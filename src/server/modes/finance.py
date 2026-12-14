"""
Server-side Finance TCG mode adapter.

Encapsulates the Finance game loop, human-action handling, and action dispatch
for the 5-phase Finance TCG engine (PRE_MARKET → RESEARCH → TRADING_SESSION →
SETTLEMENT → MARKET_CLOSE).
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, log_entry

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

        # Wire AI action logger so the market feed shows opponent plays.
        if hasattr(tm, "action_log_handler"):
            tm.action_log_handler = (
                lambda pid, atype, obj: self._log_ai_action(session, pid, atype, obj)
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

        log = self._move_log(session, request)
        return await self.submit_human_action(session, request, action_dict, log)

    def _log_ai_action(
        self,
        session: "GameSession",
        player_id: str,
        action_type: str,
        obj: Any,
    ) -> None:
        """Append a market-feed entry for an AI action OR a stack event.

        Called by FinanceTurnManager when an AI plays a card AND when
        any spell hits/leaves the FinanceStack — so the frontend can
        render it in the market feed AND trigger the audio cues
        (order-placed / order-filled / order-cancelled).
        """
        player_name = session.player_names.get(player_id, "AI Opponent")
        card_name = getattr(obj, "name", None) or "a card"
        card_ids = [getattr(obj, "id", None)]
        icon = "cast"
        if action_type == "play_card" and _is_dark_pool_order(obj):
            # Staged face down: neither the name nor the id is shown.
            text, icon, card_ids = f"{player_name} staged a Dark Pool Order.", "play", []
        elif action_type == "play_card":
            text, icon = f"{player_name} played {card_name}.", "play"
        elif action_type == "fin_card_cast":
            text = f"{player_name} cast {card_name}."
        elif action_type == "fin_card_resolved":
            text = f"{card_name} resolved."
        elif action_type == "fin_card_countered":
            text = f"{card_name} was countered."
        elif action_type == "play_response":
            text = f"{player_name} responded with {card_name}."
        else:
            text, icon = f"{player_name} acted.", ""
        session._game_log.append(log_entry(session, text, action_type, player_id, icon=icon,
                                           card_ids=card_ids))

    def _move_log(self, session: "GameSession", request: "PlayerActionRequest") -> list[GameLogEntry]:
        """The log line for a Finance move, read from the board before it is made."""
        player_name = session.player_names.get(request.player_id, "Player")
        text, icon, card_ids = f"{player_name} acted.", "", []
        if request.action_type == "FIN_PLAY_CARD":
            card = session.game.state.objects.get(request.card_id or "")
            if _is_dark_pool_order(card):
                text, icon = f"{player_name} staged a Dark Pool Order.", "play"
            else:
                text, icon, card_ids = f"{player_name} played {card.name if card else 'a card'}.", "play", [request.card_id]
        elif request.action_type == "FIN_DECLARE_ATTACKERS":
            attackers = [a.get("attacker_id") for a in (request.attackers or [])] or [request.source_id]
            text, icon, card_ids = f"{player_name} declared attackers.", "attack", attackers
        elif request.action_type == "FIN_DECLARE_BLOCKERS":
            blockers = [b.get("blocker_id") for b in request.blockers] or [request.source_id]
            text, icon, card_ids = f"{player_name} declared blockers.", "block", blockers
        elif request.action_type == "FIN_ACTIVATE_ABILITY":
            text, icon, card_ids = f"{player_name} activated an ability.", "ability", [request.source_id]
        elif request.action_type == "FIN_END_PHASE":
            text, icon = f"{player_name} ended the phase.", "turn"
        elif request.action_type == "FIN_END_TURN":
            phase = getattr(getattr(session.game.turn_manager, "fin_turn_state", None), "phase", None)
            if phase is not None and phase.name == "TRADING_SESSION":
                text, icon = f"{player_name} closed the market.", "turn"
            else:
                text, icon = f"{player_name} ended the turn.", "turn"
        return [log_entry(session, text, request.action_type.lower(), request.player_id,
                          icon=icon, card_ids=card_ids)]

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
