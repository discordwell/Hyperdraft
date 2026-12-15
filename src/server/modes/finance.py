"""
Server-side Finance TCG mode adapter.

Encapsulates the Finance game loop, human-action handling, and action dispatch
for the 5-phase Finance TCG engine (PRE_MARKET → RESEARCH → TRADING_SESSION →
SETTLEMENT → MARKET_CLOSE).

The game log is written from the engine's events (``log_line``), one line per
happening, the same for both seats; a move writes a line of its own only when
no event names it (a person's ability activation).
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, fits_log_line, log_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


class FinanceModeAdapter(ModeAdapter):
    """Finance TCG server adapter."""

    action_prefix = "FIN"
    timeout_action = "FIN_END_TURN"
    end_turn_actions = frozenset({"FIN_END_TURN", "FIN_END_PHASE"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.finance_adapter import FinanceAIAdapter

        # Resolve global difficulty from session.
        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get("difficulty", session.ai_difficulty or "medium")
        else:
            difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        tm = session.game.turn_manager

        # Register AI handlers per AI player. Skip ultra-AI players — those are
        # driven externally via /action (an external Claude Code agent).
        ai_player_ids = [pid for pid in session.player_ids if pid not in session.human_players]
        for pid in ai_player_ids:
            if session.is_ultra_ai_player(pid):
                continue
            profile = session.ai_profiles_by_player.get(pid) or {}
            player_diff = profile.get("difficulty", difficulty)
            adapter = FinanceAIAdapter(difficulty=str(player_diff).strip().lower())
            if hasattr(tm, "set_ai_handler"):
                tm.set_ai_handler(pid, adapter)

        # Wire the combat manager onto the turn manager (it's built separately by Game.__init__).
        if hasattr(tm, "finance_combat_manager") and tm.finance_combat_manager is None:
            combat_mgr = getattr(session.game, "combat_manager", None)
            if combat_mgr is not None:
                tm.finance_combat_manager = combat_mgr

        # Detach ultra-AI seats so the finance turn manager routes them via
        # human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler (humans OR ultra AIs).
        if (session.human_players or session.has_ultra_ai) and hasattr(tm, "human_action_handler"):
            tm.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            tm.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid, gs)
            )

    async def get_human_choice(self, session: "GameSession", player_id: str, game_state: Any) -> None:
        """Wait until ``player_id`` answers the pending choice through /choice.

        Registered as the turn manager's ``human_choice_handler``. It releases
        the request that led here (a person's End Turn returns while the
        engine waits on their Dark Pool target), and sets the session's choice
        future as the MTG path does, so ``session.handle_choice`` answers it.
        After ``HUMAN_ACTION_TIMEOUT_S`` it answers with the choice's
        ``heuristic_pick``, else its first ``min_choices`` options. A future
        that ``finish_match`` cancelled (the game is over) returns quietly; a
        cancellation of the game loop's own task propagates.
        """
        choice = session.game.state.pending_choice
        if choice is None or choice.player != player_id:
            return
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        future = asyncio.get_event_loop().create_future()
        session._pending_choice_future = future
        session._pending_choice_player_id = player_id
        session._pending_choice_id = choice.id
        try:
            await broadcast_state(session)
            done, _ = await asyncio.wait({future}, timeout=HUMAN_ACTION_TIMEOUT_S)
            if not done:
                session.game.submit_choice(choice.id, player_id, _timeout_answer(choice))
        finally:
            if session._pending_choice_future is future:
                session._pending_choice_future = None
                session._pending_choice_player_id = None
                session._pending_choice_id = None

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Dispatch a Finance player action to the pending turn-manager future."""
        active_player = session.game.get_active_player()

        # Blockers can come from the non-active player during the opponent's
        # TRADING_SESSION combat sub-phase. Response actions can also come
        # from the non-active player during a priority window.
        is_block_declaration = request.action_type == "FIN_DECLARE_BLOCKERS"
        is_response = request.action_type in ("FIN_PLAY_RESPONSE", "FIN_PASS_RESPONSE")
        if request.player_id != active_player and not is_block_declaration and not is_response:
            return False, "Not your turn"

        target_id = request.targets[0][0] if request.targets and request.targets[0] else None
        action_dict: dict[str, Any] = {"action_type": request.action_type}
        log: list[GameLogEntry] = []

        if request.action_type == "FIN_PLAY_CARD":
            if not request.card_id:
                return False, "FIN_PLAY_CARD requires card_id"
            action_dict = {
                "action_type": "FIN_PLAY_CARD_ACTION",
                "card_id": request.card_id,
                "targets": [target_id] if target_id else [],
            }
        elif request.action_type == "FIN_ACTIVATE_ABILITY":
            action_dict = {
                "action_type": "FIN_ACTIVATE_ABILITY",
                "source_id": request.source_id,
                "ability_index": request.ability_index if hasattr(request, "ability_index") else 0,
                "targets": [target_id] if target_id else [],
            }
            # No engine event names an activation, so the move writes its line.
            source = session.game.state.objects.get(request.source_id or "")
            seat = _seat(session, request.player_id)
            text = _fit(f"{seat} activated {source.name if source else 'an ability'}.", f"{seat} activated an ability.")
            log = [log_entry(session, text, "fin_activate_ability", request.player_id, icon="ability",
                             card_ids=[request.source_id])]
        elif request.action_type == "FIN_DECLARE_ATTACKERS":
            attackers = list(request.attackers or [])
            if not attackers and request.source_id:
                attackers = [request.source_id]
            action_dict = {
                "action_type": "FIN_DECLARE_ATTACKERS",
                "attackers": attackers,
            }
        elif request.action_type == "FIN_DECLARE_BLOCKERS":
            # The board sends [{attacker_id, blocker_id}]; the engine takes
            # {attacker_id: blocker_id}.
            pairs = [(b.get("attacker_id"), b.get("blocker_id")) for b in request.blockers]
            if not all(attacker and blocker for attacker, blocker in pairs):
                return False, "Each block needs attacker_id and blocker_id"
            # The engine takes one blocker per attacker; a dict would keep only
            # the last of two pairs that name one attacker.
            named = [attacker for attacker, _ in pairs]
            twice = next((attacker for attacker in named if named.count(attacker) > 1), None)
            if twice is not None:
                card = session.game.state.objects.get(twice)
                return False, f"{card.name if card else 'An attacker'} can be blocked by one Trader"
            blocks = dict(pairs)
            if not blocks and request.source_id and target_id:
                # source_id = blocker, target_id = attacker it's blocking
                blocks = {target_id: request.source_id}
            action_dict = {
                "action_type": "FIN_DECLARE_BLOCKERS",
                "blocks": blocks,
            }
        elif request.action_type == "FIN_PLAY_RESPONSE":
            if not request.card_id:
                return False, "FIN_PLAY_RESPONSE requires card_id"
            # Targets here name the stack item being responded to (top of
            # stack). Pass through verbatim so engine.find() works.
            action_dict = {
                "action_type": "FIN_PLAY_RESPONSE",
                "card_id": request.card_id,
                "targets": list(request.targets or []),
            }
        elif request.action_type == "FIN_PASS_RESPONSE":
            action_dict = {"action_type": "FIN_PASS_RESPONSE"}
        elif request.action_type in ("FIN_END_PHASE", "FIN_END_TURN"):
            action_dict = {"action_type": request.action_type}
        else:
            return False, f"Unknown Finance action: {request.action_type}"

        answer = await self.submit_human_action(session, request, action_dict, log)
        # The move's own events are in the log when its request is answered.
        session._drain_event_log()
        return answer

    # --- Game log -----------------------------------------------------------
    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """One line for an engine event a person should see, or None.

        A card played (a Dark Pool Order is "staged", with no name and no
        card id), an Order cast, resolved or countered, a Dark Pool Order
        fired, an attack, a block, damage, a Trader liquidated, Capital lost
        or gained, the Leverage tick, a draw (no name), a discard, an empty
        deck's damage and the game's end. Each line has at most 8 words and
        its number in ``amount`` only. An event that did not resolve has no
        line, and a ``LIFE_CHANGE`` that a named event caused (the Leverage
        tick's charge, an empty deck's damage) has none of its own.
        """
        from src.engine.types import EventStatus

        if event.status != EventStatus.RESOLVED:
            return None
        build = _LINES.get(event.type.name)
        return build(session, event) if build is not None else None

    # --- Client state -------------------------------------------------------
    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """Phase, dark pool, derivative desks, the priority stack, an open
        response window, and in ``mode_state`` an open block prompt and the
        attached Derivatives' hosts."""
        tm = session.game.turn_manager
        finance_phase = tm.fin_turn_state.phase.name if hasattr(tm, "fin_turn_state") else None
        turn_data: dict = {}
        for pid in game_state.players:
            desk_key = f"finance_deriv_desk_{pid}"
            turn_data[desk_key] = game_state.turn_data.get(desk_key, [])

        stack: list[dict] = []
        fin_stack = getattr(tm, "fin_stack", None)
        if fin_stack is not None:
            for item in fin_stack.items:
                obj = game_state.objects.get(item.card_id)
                name = obj.name if obj is not None else ""
                stack.append({
                    "card_id": item.card_id,
                    "controller": item.controller,
                    "name": name,
                    "is_response": item.is_response,
                    "countered": item.countered,
                })

        pending_response = None
        pending_player = getattr(getattr(tm, "fin_turn_state", None), "pending_response_player", None)
        if pending_player and stack:
            top = stack[-1]
            pending_response = {
                "prompted_player_id": pending_player,
                "top_card_id": top["card_id"],
                "top_card_name": top["name"],
                "top_controller": top["controller"],
            }

        fields = {
            "finance_phase": finance_phase,
            "finance_dark_pool": _dark_pool_for(game_state, viewer_id),
            "finance_turn_data": turn_data,
            "finance_stack": stack,
            "finance_pending_response": pending_response,
        }
        mode_state: dict[str, Any] = {}
        combat = _block_prompt(tm)
        if combat is not None:
            mode_state["finance_combat"] = combat
        attachments = _attachments(game_state)
        if attachments:
            mode_state["finance_attachments"] = attachments
        if mode_state:
            fields["mode_state"] = mode_state
        return fields


# =============================================================================
# The log
# =============================================================================


def _seat(session: "GameSession", player_id: Optional[str]) -> str:
    return session.player_names.get(player_id, "A player") if player_id else "A player"


def _fit(*texts: str) -> str:
    """The first text of at most 8 words; the last one if none is."""
    return next((text for text in texts if fits_log_line(text)), texts[-1])


def _card(session: "GameSession", object_id: Optional[str]) -> Any:
    return session.game.state.objects.get(object_id) if object_id else None


def _line(session: "GameSession", event: Any, player: Optional[str], icon: str, *texts: str,
          card_ids: tuple = (), amount: Optional[int] = None) -> GameLogEntry:
    return log_entry(session, _fit(*texts), event.type.name.lower(), player, icon=icon,
                     card_ids=card_ids, amount=amount)


def _active(session: "GameSession") -> Optional[str]:
    return session.game.turn_manager.fin_turn_state.active_player_id


def _played(session, event):
    from src.engine.types import CardType

    payload = event.payload
    card, player = _card(session, payload.get("card_id")), payload.get("player")
    if card is None or player is None:
        return None
    seat = _seat(session, player)
    if _is_dark_pool_order(card):
        # Staged face down: neither the name nor the id is shown.
        return _line(session, event, player, "play", f"{seat} staged a Dark Pool Order.")
    if card.characteristics.types & {CardType.FIN_ORDER, CardType.FIN_STRATEGY}:
        return None  # its cast line names it
    return _line(session, event, player, "play", f"{seat} played {card.name}.", f"Played {card.name}.",
                 card_ids=(card.id,))


def _cast(session, event):
    card, player = _card(session, event.payload.get("card_id")), event.payload.get("controller")
    if card is None:
        return None
    seat = _seat(session, player)
    verb = "responded with" if event.payload.get("is_response") else "cast"
    return _line(session, event, player, "cast", f"{seat} {verb} {card.name}.", f"Cast {card.name}.",
                 card_ids=(card.id,))


def _resolved(session, event):
    card = _card(session, event.payload.get("card_id"))
    if card is None:
        return None
    return _line(session, event, event.payload.get("controller"), "cast", f"{card.name} resolved.",
                 card_ids=(card.id,))


def _countered(session, event):
    card = _card(session, event.payload.get("card_id"))
    if card is None:
        return None
    return _line(session, event, event.payload.get("controller"), "cast", f"{card.name} was countered.",
                 card_ids=(card.id,))


def _dark_pool_fired(session, event):
    card = _card(session, event.payload.get("obj_id"))
    if card is None:
        return None
    return _line(session, event, card.controller, "cast", f"Dark Pool: {card.name} fired.", "Dark Pool fired.",
                 card_ids=(card.id,))


def _attack(session, event):
    attacker = _card(session, event.payload.get("attacker_id"))
    if attacker is None:
        return None
    return _line(session, event, event.payload.get("attacking_player") or attacker.controller, "attack",
                 f"{attacker.name} attacks.", card_ids=(attacker.id,))


def _block(session, event):
    blocker, attacker = _card(session, event.payload.get("blocker_id")), _card(session, event.payload.get("attacker_id"))
    if blocker is None:
        return None
    return _line(session, event, blocker.controller, "block",
                 f"{blocker.name} blocks {attacker.name}." if attacker else f"{blocker.name} blocks.",
                 f"{blocker.name} blocks.", card_ids=(blocker.id, attacker.id if attacker else None))


def _damage(session, event):
    payload = event.payload
    amount = payload.get("amount") or 0
    target = payload.get("target")
    if amount <= 0:
        return None
    source = _card(session, payload.get("source") or event.source)
    # Combat happens in the attacker's turn: the line is that seat's, so the
    # log replays a bot's turn step by step even where a blocker hits back.
    player = _active(session) if payload.get("is_combat") else (source.controller if source else _active(session))
    if target in session.game.state.players:
        return _line(session, event, player, "damage", f"{_seat(session, target)} took damage.",
                     card_ids=(source.id if source else None,), amount=amount)
    card = _card(session, target)
    if card is None:
        return None
    return _line(session, event, player, "damage", f"{card.name} took damage.",
                 card_ids=(source.id if source else None, card.id), amount=amount)


_COMBAT_HITS = ("finance_combat_unblocked", "finance_combat_overflow")


def _life(session, event):
    payload = event.payload
    amount = payload.get("amount") or 0
    player = payload.get("player")
    if amount == 0 or player not in session.game.state.players:
        return None
    seat = _seat(session, player)
    source = _card(session, payload.get("source") or event.source)
    if amount > 0:
        return _line(session, event, player, "heal", f"{seat} gained Capital.",
                     card_ids=(source.id if source else None,), amount=amount)
    if payload.get("reason") in _COMBAT_HITS and source is not None:
        return _line(session, event, source.controller, "damage", f"{source.name} hit {seat}.",
                     f"{source.name} hit.", card_ids=(source.id,), amount=-amount)
    # An empty deck's damage has no source, and the Leverage tick charges its
    # own controller with no reason: the event before it has the line.
    if source is None or (source.controller == player and not payload.get("reason")):
        return None
    return _line(session, event, source.controller, "damage", f"{seat} lost Capital.",
                 card_ids=(source.id,), amount=-amount)


def _destroyed(session, event):
    from src.engine.types import CardType

    card = _card(session, event.payload.get("object_id"))
    if card is None:
        return None
    verb = "was liquidated" if CardType.FIN_TRADER in card.characteristics.types else "was destroyed"
    return _line(session, event, _active(session) or card.controller, "death", f"{card.name} {verb}.",
                 card_ids=(card.id,))


def _leverage(session, event):
    """One line per Market Close: the tick charges each leveraged card in
    one batch, so a tick right after another of the same seat and turn adds
    its charge and its card to that line."""
    payload = event.payload
    player, amount = payload.get("player"), payload.get("leverage") or 0
    card_id = payload.get("object_id")
    last = session._game_log[-1] if session._game_log else None
    turn = getattr(session.game.turn_manager, "turn_number", 0)
    if last is not None and last.event_type == "fin_leverage_tick" and (last.player, last.turn) == (player, turn):
        last.amount = (last.amount or 0) + amount
        last.card_ids = [*last.card_ids, *([card_id] if card_id else [])]
        return None
    return _line(session, event, player, "damage", f"{_seat(session, player)} paid Leverage.",
                 card_ids=(card_id,), amount=amount)


def _draw(session, event):
    payload = event.payload
    player = payload.get("player")
    count = payload.get("amount")
    if count is None:
        count = payload.get("count", 1)
    if not count or count <= 0 or player not in session.game.state.players:
        return None
    seat = _seat(session, player)
    # Hidden: no name and no card id.
    if count == 1:
        return _line(session, event, player, "draw", f"{seat} drew a card.")
    return _line(session, event, player, "draw", f"{seat} drew cards.", amount=count)


def _discard(session, event):
    payload = event.payload
    card, player = _card(session, payload.get("card_id")), payload.get("player")
    if card is None:
        return None
    seat = _seat(session, player or card.owner)
    return _line(session, event, player or card.owner, "discard", f"{seat} discarded {card.name}.",
                 f"Discarded {card.name}.", card_ids=(card.id,))


def _fatigue(session, event):
    player = event.payload.get("player")
    return _line(session, event, player, "damage", f"{_seat(session, player)} has no cards to draw.",
                 amount=event.payload.get("amount"))


def _loses(session, event):
    player = event.payload.get("player")
    seat = _seat(session, player)
    if event.payload.get("reason") == "bankruptcy":
        return _line(session, event, player, "turn", f"{seat} went bankrupt.")
    return _line(session, event, player, "turn", f"{seat} lost the game.")


def _wins(session, event):
    player = event.payload.get("player")
    players = session.game.state.players
    # Only a win that took: the engine ends the game by its losers.
    if player not in players or players[player].has_lost or not all(
        p.has_lost for pid, p in players.items() if pid != player
    ):
        return None
    seat = _seat(session, player)
    if event.payload.get("reason") == "monopoly_position":
        return _line(session, event, player, "turn", f"{seat} won with Monopoly Position.", f"{seat} won.")
    return _line(session, event, player, "turn", f"{seat} won.")


_LINES = {
    "FIN_PLAY_CARD": _played,
    "FIN_CARD_CAST": _cast,
    "FIN_CARD_RESOLVED": _resolved,
    "FIN_CARD_COUNTERED": _countered,
    "FIN_MARKET_EVENT": _dark_pool_fired,
    "ATTACK_DECLARED": _attack,
    "BLOCK_DECLARED": _block,
    "DAMAGE": _damage,
    "LIFE_CHANGE": _life,
    "OBJECT_DESTROYED": _destroyed,
    "FIN_LEVERAGE_TICK": _leverage,
    "DRAW": _draw,
    "DISCARD": _discard,
    "FATIGUE_DAMAGE": _fatigue,
    "PLAYER_LOSES": _loses,
    "PLAYER_WINS": _wins,
}


# =============================================================================
# The client fields
# =============================================================================


def _is_dark_pool_order(obj: Any) -> bool:
    return bool(getattr(getattr(obj, "card_def", None), "_dark_pool", False))


def _dark_pool_for(game_state: Any, viewer_id: Optional[str]) -> Optional[str]:
    """The staged Dark Pool Order's id for the seat that staged it, "staged"
    for anyone else, None while the slot is empty."""
    staged = game_state.turn_data.get("finance_dark_pool")
    if staged is None:
        return None
    card = game_state.objects.get(staged)
    if card is not None and viewer_id is not None and card.controller == viewer_id:
        return staged
    return "staged"


def _timeout_answer(choice: Any) -> list[Any]:
    """The selection a choice gets when the person does not answer in time."""
    pick = (choice.callback_data or {}).get("heuristic_pick")
    if pick is not None:
        return list(pick) if isinstance(pick, list) else [pick]
    answer = []
    for option in choice.options[: choice.min_choices]:
        if isinstance(option, dict):
            answer.append(option["id"] if option.get("id") is not None else option.get("index", option))
        else:
            answer.append(option)
    return answer


def _attachments(game_state: Any) -> dict[str, str]:
    """Each Derivative on the battlefield whose host is on the battlefield,
    mapped to that host's id. Attachment is public, so every viewer gets it."""
    from src.engine.types import CardType

    battlefield = game_state.zones.get("battlefield")
    if battlefield is None:
        return {}
    on_field = set(battlefield.objects)
    hosts = {}
    for oid in battlefield.objects:
        obj = game_state.objects.get(oid)
        if obj is None or CardType.FIN_DERIVATIVE not in obj.characteristics.types:
            continue
        host = getattr(obj.state, "attached_to", None)
        if host in on_field:
            hosts[oid] = host
    return hosts


def _block_prompt(tm: Any) -> Optional[dict[str, Any]]:
    """The block prompt the board draws while the engine waits on a person's
    blocks: the attacking and defending seats and each declared attacker that
    is on the battlefield and attacking. None while no block is asked."""
    turn_state = tm.fin_turn_state
    defender = turn_state.awaiting_blocks_from
    if defender is None:
        return None
    return {
        "phase": "declare_blockers",
        "attacking_player": turn_state.active_player_id,
        "defending_player": defender,
        "attackers": [{"attacker_id": aid} for aid in tm.attacking_now(turn_state.attackers_declared)],
    }
