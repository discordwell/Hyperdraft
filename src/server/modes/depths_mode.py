"""
Server-side Depths: Submarine Fleet mode adapter.

Setup, the request-to-action mapping and the client fields for the 5-phase
Depths engine (DIVE → MANEUVER → ENGAGEMENT → REGROUP → SURFACE). The game
loop and the human prompt are the base adapter's.
"""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import HUMAN_ACTION_TIMEOUT_S, ModeAdapter, broadcast_state, log_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


_ANSWER_ID_FIELDS = ("attacker_id", "target_id", "interceptor_id")


def _answer_shape_problem(request: "PlayerActionRequest") -> Optional[str]:
    """Why an ``attackers`` or ``interceptors`` row cannot reach the engine, or None.

    The request model leaves the rows' values untyped, and the turn manager
    uses the ids as dictionary keys, so a list there would raise inside the
    game loop. A missing key is the engine's to refuse.
    """
    for name, rows in (("attackers", request.attackers), ("interceptors", request.interceptors)):
        for row in rows or []:
            if not isinstance(row, dict):
                return f"Each of {name} must be an object"
            for field in _ANSWER_ID_FIELDS:
                if row.get(field) is not None and not isinstance(row[field], str):
                    return f"{field} must be an object id"
            if row.get("firing_band") is not None and not isinstance(row["firing_band"], str):
                return "firing_band must be a band name"
    return None


class DepthsModeAdapter(ModeAdapter):
    """Depths: Submarine Fleet server adapter."""

    action_prefix = "DEPTHS"
    timeout_action = "DEPTHS_END_TURN"
    # A defence answer waits through the rest of the bot's turn.
    end_turn_actions = frozenset({"DEPTHS_END_TURN", "DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.depths_adapter import DepthsAIAdapter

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

        # Register AI handlers per AI player. Skip ultra-AI players — those
        # are driven externally via /action (an external Claude Code agent).
        ai_player_ids = [pid for pid in session.player_ids if pid not in session.human_players]
        for pid in ai_player_ids:
            if session.is_ultra_ai_player(pid):
                continue
            profile = session.ai_profiles_by_player.get(pid) or {}
            player_diff = profile.get("difficulty", difficulty)
            adapter = DepthsAIAdapter(difficulty=str(player_diff).strip().lower())
            if hasattr(tm, "set_ai_handler"):
                tm.set_ai_handler(adapter, pid)
            if hasattr(tm, "set_ai_player"):
                tm.set_ai_player(pid)

        # Detach ultra-AI seats so the depths turn manager routes them via
        # human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler (humans OR ultra AIs).
        if (session.human_players or session.has_ultra_ai) and hasattr(tm, "human_action_handler"):
            tm.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )
            # Only people are asked to defend: an Ultra agent leaves whenever
            # it is not the active seat and owes no choice, so a defence
            # prompt would wait out its timeout. It defends as a seat
            # without a handler does: not at all.
            tm.defence_prompt_seats = set(session.human_players)
            tm.human_choice_handler = (
                lambda pid, gs: self.get_human_choice(session, pid)
            )

    async def get_human_choice(self, session: "GameSession", player_id: str) -> None:
        """Wait until ``player_id`` answers the engine's pending choice.

        Registered as the turn manager's ``human_choice_handler``. Opens the
        wait the MTG path opens (``GameSession._get_human_action``), so the
        ``/choice`` route answers it through ``session.handle_choice``. After
        ``HUMAN_ACTION_TIMEOUT_S`` the choice gets its first options. A game
        that ends meanwhile (``finish_match`` cancels the wait) returns at once.
        """
        choice = session.game.get_pending_choice_for_player(player_id)
        if choice is None:
            return
        # The move that led here (an End Turn that reached Surface) is done.
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        future = asyncio.get_event_loop().create_future()
        session._pending_choice_future = future
        session._pending_choice_player_id = player_id
        session._pending_choice_id = choice.id
        await broadcast_state(session)
        try:
            await asyncio.wait_for(future, timeout=HUMAN_ACTION_TIMEOUT_S)
        except asyncio.TimeoutError:
            first = [opt.get("id") if isinstance(opt, dict) else opt
                     for opt in choice.options[:choice.min_choices]]
            session.game.submit_choice(choice.id, player_id, first)
        except asyncio.CancelledError:
            # The game loop's own cancellation goes on; a wait finish_match
            # cancelled ends here.
            task = asyncio.current_task()
            if task is not None and task.cancelling():
                raise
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
        """Dispatch a Depths player action to the pending turn-manager future."""
        shape_problem = _answer_shape_problem(request)
        if shape_problem:
            return False, shape_problem

        active_player = session.game.get_active_player()

        # Detection and interceptor responses can come from the non-active player.
        non_active_actions = {"DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"}
        if request.player_id != active_player and request.action_type not in non_active_actions:
            return False, "Not your turn"

        action_dict: dict[str, Any] = {"action_type": request.action_type}

        atype = request.action_type

        if atype in ("DEPTHS_DEPLOY_VESSEL", "DEPTHS_PLAY_CARD"):
            if not request.card_id:
                return False, "DEPTHS_DEPLOY_VESSEL requires card_id"
            action_dict = {
                "action_type": "DEPTHS_DEPLOY_VESSEL",
                "card_id": request.card_id,
                "depth_band": getattr(request, "depth_band", None),
            }
        elif atype == "DEPTHS_DIVE":
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_DIVE",
                "vessel_id": vessel_id,
            }
        elif atype in ("DEPTHS_SURFACE_VESSEL", "DEPTHS_SURFACE"):
            vessel_id = getattr(request, "vessel_id", None) or request.source_id
            action_dict = {
                "action_type": "DEPTHS_SURFACE_VESSEL",
                "vessel_id": vessel_id,
            }
        elif atype == "DEPTHS_ATTACH":
            action_dict = {
                "action_type": "DEPTHS_ATTACH",
                "card_id": request.card_id,
                "target_id": request.targets[0][0] if request.targets and request.targets[0] else None,
            }
        elif atype == "DEPTHS_CAST_SPELL":
            action_dict = {
                "action_type": "DEPTHS_CAST_SPELL",
                "card_id": request.card_id,
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
            }
        elif atype == "DEPTHS_LAY_MINE":
            action_dict = {
                "action_type": "DEPTHS_LAY_MINE",
                "card_id": request.card_id,
                "depth_band": getattr(request, "depth_band", None),
            }
        elif atype == "DEPTHS_ACTIVATE_ABILITY":
            action_dict = {
                "action_type": "DEPTHS_ACTIVATE_ABILITY",
                "source_id": request.source_id,
                "ability_index": getattr(request, "ability_index", 0),
                "targets": [row[0] for row in request.targets if row] if request.targets else [],
            }
        elif atype == "DEPTHS_DECLARE_ATTACKERS":
            attackers = list(request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_ATTACKERS",
                "attackers": attackers,
            }
        elif atype == "DEPTHS_DETECT":
            # The board sends ``detect_targets``; the Ultra prompt sends
            # ``attackers: [{attacker_id}]``; ``targets`` rows also work.
            detect_targets = list(request.detect_targets or [])
            if not detect_targets and request.attackers:
                detect_targets = [a.get("attacker_id") for a in request.attackers if a.get("attacker_id")]
            if not detect_targets and request.targets:
                detect_targets = [row[0] for row in request.targets if row]
            action_dict = {
                "action_type": "DEPTHS_DETECT",
                "detect_targets": detect_targets,
            }
        elif atype == "DEPTHS_DECLARE_INTERCEPTORS":
            # The board sends ``interceptors``; the Ultra prompt sends the
            # pairs in ``attackers``.
            interceptors = list(request.interceptors or request.attackers or [])
            action_dict = {
                "action_type": "DEPTHS_DECLARE_INTERCEPTORS",
                "interceptors": interceptors,
            }
        elif atype == "DEPTHS_END_TURN":
            action_dict = {"action_type": "DEPTHS_END_TURN"}
        else:
            return False, f"Unknown Depths action: {atype}"

        return await self.submit_human_action(
            session, request, action_dict, log=[self._log_line(session, request)]
        )

    def _log_line(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> GameLogEntry:
        """The move's log line, written only if the engine takes the move."""
        player_name = session.player_names.get(request.player_id, "Player")
        atype = request.action_type
        if atype == "DEPTHS_DEPLOY_VESSEL":
            card = session.game.state.objects.get(request.card_id or "")
            text = f"{player_name} deployed {card.name if card else 'a vessel'}."
        elif atype == "DEPTHS_DECLARE_ATTACKERS":
            text = f"{player_name} declared attackers."
        elif atype == "DEPTHS_DETECT":
            text = f"{player_name} resolved detection."
        elif atype == "DEPTHS_DECLARE_INTERCEPTORS":
            text = f"{player_name} declared interceptors."
        elif atype == "DEPTHS_DIVE":
            text = f"{player_name} dived a vessel."
        elif atype == "DEPTHS_SURFACE_VESSEL":
            text = f"{player_name} surfaced a vessel."
        elif atype == "DEPTHS_LAY_MINE":
            text = f"{player_name} laid a mine."
        elif atype == "DEPTHS_CAST_SPELL":
            text = f"{player_name} cast a spell."
        elif atype == "DEPTHS_ACTIVATE_ABILITY":
            text = f"{player_name} activated an ability."
        elif atype == "DEPTHS_END_TURN":
            text = f"{player_name} ended the turn."
        else:
            text = f"{player_name} acted."
        return log_entry(session, text, atype.lower(), request.player_id)

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The turn phase, the combat context, each seat's charge cap for this
        turn and the board with each Vessel's current hull."""
        from src.engine import depths
        from src.engine.queries import get_toughness

        depths_phase = None
        ts = getattr(session.game.turn_manager, "turn_state", None)
        if ts is not None:
            phase_obj = getattr(ts, "phase", None)
            if phase_obj is not None:
                depths_phase = getattr(phase_obj, "name", str(phase_obj))

        depths_combat: dict = {}
        raw_combat = getattr(game_state, "depths_combat_context", None)
        if isinstance(raw_combat, dict):
            depths_combat = dict(raw_combat)

        # Dive refills each pool up to this turn's cap; a card's gain may pass it.
        cap = depths.DepthsChargeSystem.cap_for_turn(game_state.turn_number)
        player_fields = {pid: {"tc_max": cap, "sc_max": cap} for pid in game_state.players}

        # The shared serializer sends printed toughness for anything that is
        # not a creature; a Vessel's hull can change.
        battlefield = []
        for obj in session.game.get_battlefield():
            if session.game.mode_adapter.excludes_from_battlefield_serialization(obj):
                continue
            card = session._serialize_permanent(obj)
            if depths.is_vessel(obj):
                card.toughness = get_toughness(obj, game_state)
            battlefield.append(card)

        return {
            "depths_phase": depths_phase,
            "depths_combat": depths_combat,
            "player_fields": player_fields,
            "battlefield": battlefield,
        }
