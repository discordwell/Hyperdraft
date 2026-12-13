"""
Server-side ModeAdapter base class.

Each game mode (MTG, Hearthstone, Pokemon, Yu-Gi-Oh!) implements these hooks
so `GameSession` can stay mode-agnostic. The set of methods is the MINIMUM
needed for the orchestrator to delegate cleanly.

Note: the upstream `GameModeAdapter` in `src/engine/mode_adapter.py` handles
engine-level concerns. This class is a separate *server*-side adapter that
deals with socket-facing orchestration.
"""

from __future__ import annotations

import asyncio
import time
from typing import TYPE_CHECKING, Any, Optional, Sequence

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
) -> GameLogEntry:
    """A game-log line stamped with the current turn and time."""
    return GameLogEntry(
        turn=getattr(session.game.turn_manager, "turn_number", 0),
        text=text,
        event_type=event_type,
        player=player,
        timestamp=time.time(),
    )


async def broadcast_state(session: "GameSession") -> None:
    """Send every seat its client state."""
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

            if session.game.is_game_over():
                session.finish_match()
                await broadcast_state(session)
                break

            await broadcast_state(session)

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
        session._pending_action_future = loop.create_future()
        session._pending_player_id = player_id
        session._action_processed_event = asyncio.Event()

        await broadcast_state(session)

        try:
            action = await asyncio.wait_for(
                session._pending_action_future, timeout=HUMAN_ACTION_TIMEOUT_S
            )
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
        ``(ok, reason)`` after it applies the action, and that is returned;
        ``(False, "The game did not take the move")`` if it stored nothing. A
        turn manager without the attribute cannot say what it did: the answer
        is ``(True, "Action accepted")`` and the lines are written at once.
        """
        pending_future = session._pending_action_future
        if (
            pending_future is None
            or pending_future.done()
            or session._pending_player_id != request.player_id
        ):
            return False, "No pending action expected"

        turn_manager = session.game.turn_manager
        reports = hasattr(turn_manager, "human_action_result")
        if reports:
            turn_manager.human_action_result = None
        log_at = len(session._game_log)

        processed_event = session._action_processed_event
        pending_future.set_result(action_dict)
        if not reports:
            # The answer will be ok whatever the engine does, so the lines go
            # in now, where the states sent while the engine acts show them.
            session._game_log.extend(log)
        session._record_frame(action=request.model_dump())

        timeout = 30.0 if request.action_type in self.end_turn_actions else 5.0
        if processed_event:
            try:
                await asyncio.wait_for(processed_event.wait(), timeout=timeout)
            except asyncio.TimeoutError:
                pass

        # Clear only the context resolved here: the engine may already have
        # opened the next prompt.
        if session._pending_action_future is pending_future:
            session._pending_action_future = None
            session._pending_player_id = None
        if session._action_processed_event is processed_event:
            session._action_processed_event = None

        # Let the game loop take the next step before the response is built.
        await asyncio.sleep(0.05)

        if not reports:
            return True, "Action accepted"
        answer = turn_manager.human_action_result or (False, "The game did not take the move")
        if answer[0]:
            session._game_log[log_at:log_at] = list(log)
        return answer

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
