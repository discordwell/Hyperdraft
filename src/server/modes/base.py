"""
Server-side ModeAdapter base class.

Each game mode overrides these hooks so `GameSession` can stay mode-agnostic.
The base class also holds the one game loop, human prompt and move submit
that the modes driven by a turn manager's ``human_action_handler`` share, and
the game-log helpers.

Note: the upstream `GameModeAdapter` in `src/engine/mode_adapter.py` handles
engine-level concerns. This class is a separate *server*-side adapter that
deals with socket-facing orchestration.
"""

from __future__ import annotations

import asyncio
import time
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Optional, Sequence

from src.server.bot_room import give_way, long_enough
from src.server.models import GameLogEntry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import (
        CardData,
        PlayerActionRequest,
    )


# A seat that lets the human prompt time out this many times in a row (both
# seats counted together) is taken as gone, and the match is marked finished.
MAX_CONSECUTIVE_TIMEOUTS = 3
HUMAN_ACTION_TIMEOUT_S = 300.0


def log_entry(
    session: "GameSession",
    text: str,
    event_type: str,
    player: Optional[str] = None,
    *,
    icon: str = "",
    card_ids: Sequence[Optional[str]] = (),
    amount: Optional[int] = None,
) -> GameLogEntry:
    """A game-log line stamped with the current turn and time."""
    return GameLogEntry(
        turn=getattr(session.game.turn_manager, "turn_number", 0),
        text=text,
        event_type=event_type,
        player=player,
        timestamp=time.time(),
        icon=icon,
        card_ids=[cid for cid in card_ids if cid],
        amount=amount,
    )


# PLAN section 3.2 rule 7: a log line has at most this many words.
MAX_LOG_WORDS = 8


def fits_log_line(text: str) -> bool:
    """True when ``text`` has at most ``MAX_LOG_WORDS`` words that contain a letter."""
    return sum(1 for word in text.split() if any(ch.isalpha() for ch in word)) <= MAX_LOG_WORDS


def _seat_name(session: "GameSession", player_id: Optional[str]) -> str:
    return session.player_names.get(player_id, "A player") if player_id else "A player"


def _object_or_seat(session: "GameSession", target_id: Optional[str]) -> tuple[str, Optional[str]]:
    """The name to print for a target, and its card id when it is a card.

    A hero is its seat (a hero card and its player are one target)."""
    from src.engine.types import CardType

    state = session.game.state
    if target_id in state.players:
        return _seat_name(session, target_id), None
    obj = state.objects.get(target_id) if target_id else None
    if obj is None:
        return "a target", None
    if CardType.HERO in obj.characteristics.types:
        return _seat_name(session, obj.controller), obj.id
    return obj.name, obj.id


def pipeline_log_line(session: "GameSession", event: Any) -> Optional[GameLogEntry]:
    """A log line for an event the shared ``Game`` engine emits through the
    pipeline, or None for an event it does not describe.

    Describes a card played (hand to battlefield) or cast, an attack, damage
    to a player or a card, a creature or minion that dies, and life gained.
    A damage or life line has its number in the text only (``amount`` is
    None), so a log that draws both shows it once. A prevented event did not
    happen and gets no line. A mode's ``log_line`` may call this; nothing
    calls it by default.
    """
    from src.engine.types import CardType, EventStatus, EventType, ZoneType

    if event.status != EventStatus.RESOLVED:
        return None
    state = session.game.state
    payload = event.payload or {}
    kind = event.type.name.lower()

    if event.type in (EventType.ZONE_CHANGE, EventType.OBJECT_DESTROYED):
        obj = state.objects.get(payload.get("object_id"))
        if obj is None:
            return None
        moved = (payload.get("from_zone_type"), payload.get("to_zone_type"))
        if event.type == EventType.ZONE_CHANGE and moved == (ZoneType.HAND, ZoneType.BATTLEFIELD):
            return log_entry(session, f"{_seat_name(session, obj.controller)} played {obj.name}.", kind,
                             obj.controller, icon="play", card_ids=[obj.id])
        # Destroying moves the card itself, with no ZONE_CHANGE; a sacrifice
        # is a ZONE_CHANGE. Either way it is one line.
        dies = event.type == EventType.OBJECT_DESTROYED or moved == (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD)
        if dies and obj.characteristics.types & {CardType.CREATURE, CardType.MINION}:
            return log_entry(session, f"{obj.name} died.", kind, obj.controller,
                             icon="death", card_ids=[obj.id])
        return None

    if event.type in (EventType.CAST, EventType.SPELL_CAST):
        obj = state.objects.get(payload.get("spell_id") or payload.get("card_id") or event.source)
        if obj is None:
            return None
        caster = payload.get("caster") or payload.get("controller") or obj.controller
        return log_entry(session, f"{_seat_name(session, caster)} cast {obj.name}.", kind, caster,
                         icon="cast", card_ids=[obj.id])

    if event.type == EventType.ATTACK_DECLARED:
        attacker = state.objects.get(payload.get("attacker_id"))
        if attacker is None:
            return None
        target_name, target_card = _object_or_seat(session, payload.get("target_id"))
        text = f"{attacker.name} attacked {target_name}."
        if not fits_log_line(text):
            text = f"{attacker.name} attacked."
        return log_entry(session, text, kind, payload.get("attacking_player") or attacker.controller,
                         icon="attack", card_ids=[attacker.id, target_card])

    if event.type == EventType.DAMAGE:
        amount = payload.get("amount") or 0
        if amount <= 0:
            return None
        target_name, target_card = _object_or_seat(session, payload.get("target"))
        source = state.objects.get(payload.get("source") or event.source or "")
        return log_entry(session, f"{target_name} took {amount} damage.", kind,
                         source.controller if source else None, icon="damage",
                         card_ids=[source.id if source else None, target_card])

    if event.type == EventType.LIFE_CHANGE:
        amount = payload.get("amount") or 0
        player = payload.get("player")
        if amount <= 0 or player not in state.players:
            return None
        source = state.objects.get(event.source or "")
        return log_entry(session, f"{_seat_name(session, player)} gained {amount} life.", kind, player,
                         icon="heal", card_ids=[source.id if source else None])

    return None


@dataclass
class PendingMove:
    """A person's move handed to an engine that reports, not yet answered.

    ``lines`` go in the log at ``log_at`` (its length at the submit) once
    ``turn_manager.human_action_result`` says the move was taken. ``answer``
    is that result, kept when the move is settled.
    """

    lines: list[GameLogEntry]
    log_at: int
    turn_manager: Any
    answer: Optional[tuple[bool, str]] = None


def settle_move(session: "GameSession") -> None:
    """Settle the session's pending move once its engine has answered.

    An ok answer writes the move's lines at ``log_at``; a refusal drops them;
    with no answer yet the move stays pending. A settled move is no longer
    pending, so its lines are written once.
    """
    move: Optional[PendingMove] = getattr(session, "_pending_move", None)
    if move is None or move.turn_manager.human_action_result is None:
        return
    move.answer = move.turn_manager.human_action_result
    session._pending_move = None
    if move.answer[0]:
        session._game_log[move.log_at:move.log_at] = move.lines


async def broadcast_state(session: "GameSession") -> None:
    """Send every seat its client state.

    A move the engine has answered is settled first, socket or not, so this
    push and every state built after it hold the move's lines (the push that
    ends the game included).
    """
    settle_move(session)
    if not session.on_state_change:
        return
    for pid in session.player_ids:
        state = session.get_client_state(pid)
        await session.on_state_change(pid, state.model_dump())


class ModeAdapter:
    """
    Base mode adapter. Concrete modes override as needed.

    All methods receive the `GameSession` explicitly rather than being bound
    to it — adapters are stateless singletons; per-session state lives on the
    session itself.

    A mode whose turn manager asks for each human move through
    ``human_action_handler`` (Finance, Hearthstone, Minecraft, Pokemon,
    Yu-Gi-Oh) uses the game loop and human prompt below as they are and sets
    the three class attributes.
    """

    # Replay frames written after each turn read "<action_prefix>_TURN_COMPLETE".
    action_prefix: str = ""
    # The action handed to the engine when the human prompt times out.
    timeout_action: str = ""
    # Submitted action types that end the turn: their request waits longer,
    # since the bot's turn runs before the engine asks the human again.
    end_turn_actions: frozenset[str] = frozenset()

    # --- Setup / teardown -------------------------------------------------
    async def setup_game(self, session: "GameSession") -> None:  # noqa: D401
        """
        Per-mode setup invoked from `GameSession.start_game`, after session
        flags are set but before `game.start_game()`.

        Default: no-op.
        """
        return None

    # --- Game loop --------------------------------------------------------
    async def run_game_loop(self, session: "GameSession") -> None:
        """Run turns until the game ends.

        ``run_turn`` waits on the human prompt during a human's turn and plays
        a bot's turn through, so the loop only records a replay frame and
        sends every seat the state after each turn.
        """
        while not session.is_finished:
            await session.game.turn_manager.run_turn()

            # The turn manager bypasses the MTG priority pipeline, so
            # `on_action_processed` never records a frame. When an Ultra agent
            # falls silent its turns end by timeout without any /action, and
            # this frame is all the replay archive gets of them.
            if session.record_actions_for_replay:
                active = session.game.get_active_player()
                session._record_frame(action={
                    "kind": "turn_complete",
                    "player_id": active,
                    "player_name": session.player_names.get(active, active or ""),
                    "action_type": f"{self.action_prefix}_TURN_COMPLETE",
                    "turn": getattr(session.game.turn_manager, "turn_number", 0),
                })

            if session.game.is_game_over() or long_enough(session):
                session.finish_match()
                await broadcast_state(session)
                break

            await broadcast_state(session)
            await give_way(session)

    # --- Action handling --------------------------------------------------
    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """
        Handle a mode-specific player action. Return (success, message).

        Only called when `session.handle_action` has already confirmed this
        action belongs to the current mode.
        """
        raise NotImplementedError

    # --- Human input callback (registered on turn_manager) ---------------
    async def get_human_action(
        self,
        session: "GameSession",
        player_id: str,
        game_state: Any,
    ) -> Any:
        """Wait until ``player_id`` submits an action; return its action dict.

        Registered as the turn manager's ``human_action_handler``. Being asked
        again means the previous action is done, so this releases the request
        that submitted it. After ``HUMAN_ACTION_TIMEOUT_S`` it returns
        ``timeout_action``.
        """
        self.on_human_prompt(session, player_id)

        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        loop = asyncio.get_event_loop()
        acted = session._pending_action_future = loop.create_future()
        session._pending_player_id = player_id
        session._action_processed_event = asyncio.Event()

        await broadcast_state(session)

        try:
            action = await asyncio.wait_for(acted, timeout=HUMAN_ACTION_TIMEOUT_S)
            session._consecutive_timeouts = 0
            return action
        except asyncio.TimeoutError:
            # An Ultra agent that died (auth failure, idle kill, OOM) never
            # acts again, and without this the engine would end one 300 s
            # turn after another until a deck-out, hours later.
            session._consecutive_timeouts += 1
            if session._consecutive_timeouts >= MAX_CONSECUTIVE_TIMEOUTS:
                session.is_finished = True
            return {"action_type": self.timeout_action}

    def on_human_prompt(self, session: "GameSession", player_id: str) -> None:
        """Called each time the human prompt opens, before it waits."""
        return None

    async def submit_human_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
        action_dict: dict,
        log: Sequence["GameLogEntry"] = (),
    ) -> tuple[bool, str]:
        """Hand ``action_dict`` to the engine waiting on ``request.player_id``
        and return the engine's answer.

        Records the replay frame and waits until the engine asks again, the
        game ends, or the wait times out (30 s for an action in
        ``end_turn_actions``, which waits through the bot's turn; 5 s
        otherwise). ``log`` is the move's lines, composed before the engine
        acts; they are written only when the answer is ok, in the log's order
        as of the submit.

        The answer: a turn manager that reports defines
        ``human_action_result``. It is cleared here, the engine stores
        ``(ok, reason)`` when it decides, and that is returned;
        ``(False, "The game did not take the move")`` if it stored nothing.
        Until then the move is the session's ``PendingMove``: the first
        ``broadcast_state`` after the answer, or this method once its wait
        ends, settles it (``settle_move``), so the lines are in every state
        pushed after the answer, the one that ends the game included. When
        this method returns the move is closed, and an answer that comes
        later writes nothing. A turn manager without the attribute cannot
        say what it did: the answer is ``(True, "Action accepted")`` and the
        lines are written at once.
        """
        pending_future = session._pending_action_future
        if (
            pending_future is None
            or pending_future.done()
            or session._pending_player_id != request.player_id
        ):
            return False, "No pending action expected"

        turn_manager = session.game.turn_manager
        move: Optional[PendingMove] = None
        if hasattr(turn_manager, "human_action_result"):
            turn_manager.human_action_result = None
            move = PendingMove(list(log), len(session._game_log), turn_manager)
            session._pending_move = move

        processed_event = session._action_processed_event
        pending_future.set_result(action_dict)
        if move is None:
            # The answer will be ok whatever the engine does, so the lines go
            # in now, where the states sent while the engine acts show them.
            session._game_log.extend(log)
        try:
            session._record_frame(action=request.model_dump())

            timeout = 30.0 if request.action_type in self.end_turn_actions else 5.0
            if processed_event:
                try:
                    await asyncio.wait_for(processed_event.wait(), timeout=timeout)
                except asyncio.TimeoutError:
                    pass

            # Clear only the context resolved here: the engine may already
            # have opened the next prompt.
            if session._pending_action_future is pending_future:
                session._pending_action_future = None
                session._pending_player_id = None
            if session._action_processed_event is processed_event:
                session._action_processed_event = None

            # Let the game loop take the next step before the response is built.
            await asyncio.sleep(0.05)
        finally:
            # Settle the move if no push has, and close it: unanswered, its
            # lines are dropped.
            if move is not None:
                settle_move(session)
                if getattr(session, "_pending_move", None) is move:
                    session._pending_move = None

        if move is None:
            return True, "Action accepted"
        return move.answer or (False, "The game did not take the move")

    # --- Game log -----------------------------------------------------------
    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """The log line for one engine event, or None.

        The session passes every event the engine appended to
        ``state.event_log`` through this, once each, before it builds a
        client state. Default: no line (a mode that writes its own lines is
        not doubled). ``pipeline_log_line`` has templates a mode may use.
        """
        return None

    # --- Card serialization ----------------------------------------------
    def serialize_card(self, session: "GameSession", obj: Any, **kwargs: Any) -> "CardData":
        """Serialize a card/permanent for the client."""
        return session._serialize_card(obj)

    # --- Client state -------------------------------------------------------
    def client_fields(
        self,
        session: "GameSession",
        game_state: Any,
        viewer_id: Optional[str],
    ) -> dict[str, Any]:
        """This mode's part of ``GameSession.get_client_state`` for ``viewer_id``.

        Returns ``GameStateResponse`` fields by name; ``get_client_state`` lays
        them over the fields every mode shares (so a mode may replace ``hand``
        or ``graveyard``). The key ``player_fields`` maps a player id to
        ``PlayerData`` fields set on that seat. A new per-game field goes in
        ``mode_state``, not in a new ``GameStateResponse`` field.
        """
        return {}

    # --- Hero power (HS-specific, no-op elsewhere) -----------------------
    def get_hero_power_name(self, session: "GameSession", player: Any) -> Optional[str]:
        return None

    def get_hero_power_cost(self, session: "GameSession", player: Any) -> int:
        return 0

    def get_hero_power_text(self, session: "GameSession", player: Any) -> Optional[str]:
        return None


def zone_entry(game_state: Any, entry: Any) -> Any:
    """Resolve a zone entry to its object: zones may hold ids or objects."""
    if isinstance(entry, str):
        return game_state.objects.get(entry)
    return entry
