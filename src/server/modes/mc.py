"""Server-side Minecraft TCG mode adapter."""

from __future__ import annotations

import asyncio
import time
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


class MinecraftModeAdapter(ModeAdapter):
    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.minecraft_adapter import MinecraftAIAdapter

        difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        ai_adapter = MinecraftAIAdapter(difficulty=str(difficulty).strip().lower())
        if hasattr(session.game.turn_manager, "set_ai_handler"):
            session.game.turn_manager.set_ai_handler(ai_adapter)
        # Treat ultra AIs as humans for mc_human_players (used by mulligan
        # routing) so the engine asks them for keep/mulligan via the human path.
        ultra_ai = set(session.ultra_ai_player_ids)
        session.game.state.turn_data["mc_human_players"] = list(session.human_players | ultra_ai)

        # Detach ultra-AI seats from the engine so its turn dispatch routes
        # them through human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )

    async def run_game_loop(self, session: "GameSession") -> None:
        while not session.is_finished:
            await session.game.turn_manager.run_turn()

            # Per-turn replay frame: MC turn manager bypasses the MTG
            # priority pipeline — see pkm.py for the longer rationale.
            if session.record_actions_for_replay:
                active = session.game.get_active_player()
                turn_mgr = session.game.turn_manager
                turn_number = getattr(turn_mgr, "turn_number", 0)
                session._record_frame(action={
                    "kind": "turn_complete",
                    "player_id": active,
                    "player_name": session.player_names.get(active, active or ""),
                    "action_type": "MC_TURN_COMPLETE",
                    "turn": turn_number,
                })

            if session.game.is_game_over():
                session.is_finished = True
                session.winner_id = session.game.get_winner()
                if session.on_state_change:
                    for pid in session.player_ids:
                        state = session.get_client_state(pid)
                        await session.on_state_change(pid, state.model_dump())
                break

            if session.on_state_change:
                for pid in session.player_ids:
                    state = session.get_client_state(pid)
                    await session.on_state_change(pid, state.model_dump())

    async def get_human_action(self, session: "GameSession", player_id: str, game_state: Any) -> dict:
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        loop = asyncio.get_event_loop()
        session._pending_action_future = loop.create_future()
        session._pending_player_id = player_id
        session._action_processed_event = asyncio.Event()

        if session.on_state_change:
            for pid in session.player_ids:
                state = session.get_client_state(pid)
                await session.on_state_change(pid, state.model_dump())

        try:
            action = await asyncio.wait_for(session._pending_action_future, timeout=300.0)
            session._mc_consecutive_timeouts = 0
            return action
        except asyncio.TimeoutError:
            session._mc_consecutive_timeouts = (
                getattr(session, "_mc_consecutive_timeouts", 0) + 1
            )
            if session._mc_consecutive_timeouts >= 3:
                session.is_finished = True
            return {"action_type": "MC_END_TURN"}

    async def handle_action(self, session: "GameSession", request: "PlayerActionRequest") -> tuple[bool, str]:
        # Mulligan decisions arrive during game setup, before any "active player"
        # exists — short-circuit before the turn-order check.
        if request.action_type == "MC_MULLIGAN_DECISION":
            if request.keep is None:
                return False, "MC_MULLIGAN_DECISION requires `keep` (true=keep, false=mulligan)"
            ok = session.resolve_mulligan_decision(request.player_id, bool(request.keep))
            if not ok:
                return False, "No mulligan prompt is currently pending for this player"
            # Push fresh state so the client clears the prompt UI immediately.
            if session.on_state_change:
                state = session.get_client_state(request.player_id)
                await session.on_state_change(request.player_id, state.model_dump())
            return True, "Mulligan decision accepted"

        active_player = session.game.get_active_player()
        combat = session.game.state.minecraft_combat or {}
        is_block_declaration = (
            request.action_type == "MC_DECLARE_BLOCKERS"
            and combat.get("phase") == "declare_blockers"
            and combat.get("defending_player") == request.player_id
        )
        if request.player_id != active_player and not is_block_declaration:
            return False, "Not your turn"

        target_id = request.targets[0][0] if request.targets and request.targets[0] else None
        action_dict: dict[str, Any] = {"action_type": request.action_type}

        if request.action_type == "MC_PLAY_CARD":
            if not request.card_id:
                return False, "MC_PLAY_CARD requires card_id"
            action_dict = {
                "action_type": "MC_PLAY_CARD",
                "card_id": request.card_id,
                "cell": request.cell,
                "target_id": target_id,
                "target_column": request.target_column,
            }
        elif request.action_type == "MC_ASSIGN_WORKER":
            action_dict = {
                "action_type": "MC_ASSIGN_WORKER",
                "worker_id": request.source_id,
                "biome_index": request.biome_index or 0,
            }
        elif request.action_type == "MC_AVATAR_ACTION":
            action_dict = {
                "action_type": "MC_AVATAR_ACTION",
                "kind": request.action_kind or "mine",
                "biome_index": request.biome_index or 0,
                "target_id": target_id,
                "target_column": request.target_column,
            }
        elif request.action_type == "MC_EXPLORE_BIOME":
            action_dict = {
                "action_type": "MC_EXPLORE_BIOME",
                "biome_index": request.biome_index or 0,
            }
        elif request.action_type == "MC_DECLARE_ATTACKERS":
            attacks = list(request.attackers or [])
            if not attacks and request.source_id:
                attacks = [{
                    "attacker_id": request.source_id,
                    "target_id": target_id,
                    "target_column": request.target_column,
                }]
            action_dict = {"action_type": "MC_DECLARE_ATTACKERS", "attackers": attacks}
        elif request.action_type == "MC_DECLARE_BLOCKERS":
            action_dict = {"action_type": "MC_DECLARE_BLOCKERS", "blockers": list(request.blockers or [])}
        elif request.action_type == "MC_END_TURN":
            action_dict = {"action_type": "MC_END_TURN"}
        else:
            return False, "Unknown Minecraft action"

        self.add_log(session, request, action_dict)

        if (
            session._pending_action_future
            and not session._pending_action_future.done()
            and session._pending_player_id == request.player_id
        ):
            is_end_turn = request.action_type == "MC_END_TURN"
            pending_future = session._pending_action_future
            processed_event = session._action_processed_event

            session._pending_action_future.set_result(action_dict)
            session._record_frame(action=request.model_dump())

            timeout = 30.0 if is_end_turn else 5.0
            if processed_event:
                try:
                    await asyncio.wait_for(processed_event.wait(), timeout=timeout)
                except asyncio.TimeoutError:
                    pass

            if session._pending_action_future is pending_future:
                session._pending_action_future = None
                session._pending_player_id = None
            if session._action_processed_event is processed_event:
                session._action_processed_event = None

            await asyncio.sleep(0.05)
            return True, "Action accepted"

        return False, "No pending action expected"

    def add_log(self, session: "GameSession", request: "PlayerActionRequest", action: dict) -> None:
        player_name = session.player_names.get(request.player_id, "Player")
        text = f"{player_name} acted."
        if request.action_type == "MC_PLAY_CARD":
            card = session.game.state.objects.get(request.card_id or "")
            text = f"{player_name} crafted {card.name if card else 'a card'}."
        elif request.action_type == "MC_ASSIGN_WORKER":
            text = f"{player_name} assigned a worker to mine."
        elif request.action_type == "MC_AVATAR_ACTION":
            text = f"{player_name} used an avatar action."
        elif request.action_type == "MC_DECLARE_ATTACKERS":
            text = f"{player_name} attacked."
        elif request.action_type == "MC_END_TURN":
            text = f"{player_name} ended the turn."
        session._game_log.append(GameLogEntry(
            turn=session.game.turn_manager.turn_number,
            text=text,
            event_type=request.action_type.lower(),
            player=request.player_id,
            timestamp=time.time(),
        ))

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """Day phase, biomes, each seat's 3x3 grid and exposed targets, combat,
        and the mulligan prompt."""
        from src.engine import minecraft as mc

        mc.cleanup_references(game_state)
        biomes = {
            pid: [dict(slot) for slot in game_state.minecraft_biomes.get(pid, [])]
            for pid in game_state.players
        }
        grid: dict = {}
        exposed_targets: dict = {}
        for pid in game_state.players:
            raw_grid = game_state.minecraft_grid.get(pid) or mc.empty_grid()
            rows = []
            for row in raw_grid:
                cells = []
                for oid in row:
                    obj = game_state.objects.get(oid) if oid else None
                    cells.append(session._serialize_permanent(obj) if obj else None)
                rows.append(cells)
            grid[pid] = rows
            exposed_targets[pid] = mc.exposed_grid_targets(game_state, pid)

        return {
            "minecraft_day_phase": game_state.minecraft_day_phase,
            "minecraft_biomes": biomes,
            "minecraft_grid": grid,
            "minecraft_combat": dict(game_state.minecraft_combat or {}),
            "minecraft_exposed_targets": exposed_targets,
            "minecraft_mulligan_pending": dict(session._mulligan_state),
        }
