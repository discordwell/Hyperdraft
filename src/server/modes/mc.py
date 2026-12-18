"""Server-side Minecraft TCG mode adapter."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter, fits_log_line, log_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


class MinecraftModeAdapter(ModeAdapter):
    action_prefix = "MC"
    timeout_action = "MC_END_TURN"
    end_turn_actions = frozenset({"MC_END_TURN"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.minecraft_adapter import MinecraftAIAdapter

        difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        ai_adapter = MinecraftAIAdapter(difficulty=str(difficulty).strip().lower())
        if hasattr(session.game.turn_manager, "set_ai_handler"):
            session.game.turn_manager.set_ai_handler(ai_adapter)
        # mc_human_players tells the legacy bot which defenders block through
        # the prompt; an Ultra seat does. The mulligan is asked only of
        # session.human_players, so an Ultra seat keeps its opening hand.
        ultra_ai = set(session.ultra_ai_player_ids)
        session.game.state.turn_data["mc_human_players"] = list(session.human_players | ultra_ai)

        # Detach ultra-AI seats from the engine so its turn dispatch routes
        # them through human_action_handler (resolved by /action).
        session.detach_ultra_from_engine_ai_sets()

        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )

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

        log = self._move_log(session, request)
        return await self.submit_human_action(session, request, action_dict, log)

    def _move_log(self, session: "GameSession", request: "PlayerActionRequest") -> list[GameLogEntry]:
        """The log line for a Minecraft move, read from the board before it is made. ``handle_action``
        passes on only the move types below."""
        player_name = session.player_names.get(request.player_id, "Player")
        if request.action_type == "MC_PLAY_CARD":
            card = session.game.state.objects.get(request.card_id or "")
            text, icon, card_ids = f"{player_name} crafted {card.name if card else 'a card'}.", "play", [request.card_id]
        elif request.action_type == "MC_ASSIGN_WORKER":
            text, icon, card_ids = f"{player_name} assigned a worker to mine.", "ability", [request.source_id]
        elif request.action_type in ("MC_AVATAR_ACTION", "MC_EXPLORE_BIOME"):
            text, icon, card_ids = f"{player_name} used an avatar action.", "ability", []
        elif request.action_type == "MC_DECLARE_ATTACKERS":
            attackers = [a.get("attacker_id") for a in (request.attackers or [])] or [request.source_id]
            text, icon, card_ids = f"{player_name} attacked.", "attack", attackers
        elif request.action_type == "MC_DECLARE_BLOCKERS":
            text, icon, card_ids = self._block_line(session, player_name, request.blockers or [])
        else:
            text, icon, card_ids = f"{player_name} ended the turn.", "turn", []
        return [log_entry(session, text, request.action_type.lower(), request.player_id,
                          icon=icon, card_ids=card_ids)]

    @staticmethod
    def _block_line(session: "GameSession", player_name: str, blockers: list) -> tuple[str, str, list]:
        """A block answer's line, naming the blocker: one pair names the attacker too when the line fits."""
        objects = session.game.state.objects
        blocker_ids = [pair.get("blocker_id") for pair in blockers]
        if not blockers:
            return f"{player_name} did not block.", "block", []
        if len(blockers) > 1:
            return f"{player_name} blocked with {len(blockers)} mobs.", "block", blocker_ids
        attacker, blocker = (objects.get(blockers[0].get(key) or "") for key in ("attacker_id", "blocker_id"))
        blocker_name = blocker.name if blocker else "a mob"
        text = f"{player_name} blocked {attacker.name if attacker else 'an attacker'} with {blocker_name}."
        if not fits_log_line(text):
            text = f"{player_name} blocked with {blocker_name}."
        return text, "block", blocker_ids

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """Day phase, biomes, each seat's 3x3 grid, combat, the mulligan
        prompt, and in ``mode_state`` the numbers a player loses to: oil
        counters, what each mob hits for when it attacks, and each avatar's
        hit and armor.

        ``mode_state.legal`` is what the viewer may do now, when the viewer is
        the seat that decides (``minecraft_legal_actions.decision``) and a seat
        the server asks by request (a person or an Ultra seat); ``[]``
        otherwise, a spectator's view included. Each offer of
        ``legal_actions`` is ``{id, kind, label, disabled_reason, request}``:
        ``kind`` is play, mine, explore, avatar_attack, declare, block or end;
        ``disabled_reason`` is None for a move the engine takes, else the
        reason it refuses it; ``request`` is the fields to send for it
        (``to_request``). A card's legal targets are its enabled ``play``
        offers' targets; one attack or one block pair is an offer, and a
        declaration or a block answer sends several in one request."""
        from src.engine import minecraft as mc
        from src.engine import minecraft_legal_actions as rules
        from src.engine.types import CardType

        mc.cleanup_references(game_state)
        biomes = {
            pid: [dict(slot) for slot in game_state.minecraft_biomes.get(pid, [])]
            for pid in game_state.players
        }
        grid: dict = {}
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

        game = session.game
        d = rules.decision(game)
        asked = d is not None and d.seat == viewer_id and viewer_id not in game.turn_manager.ai_players
        legal = [
            {"id": o.id, "kind": o.kind, "label": o.label, "disabled_reason": o.disabled_reason,
             "request": rules.to_request(o)}
            for o in (rules.legal_actions(game, viewer_id) if asked else [])
        ]

        battlefield = game_state.zones.get("battlefield")
        mobs = [
            obj for obj in (game_state.objects.get(oid) for oid in (battlefield.objects if battlefield else []))
            if obj and CardType.MC_MOB in obj.characteristics.types
        ]
        return {
            "minecraft_day_phase": game_state.minecraft_day_phase,
            "minecraft_biomes": biomes,
            "minecraft_grid": grid,
            "minecraft_combat": dict(game_state.minecraft_combat or {}),
            "minecraft_mulligan_pending": dict(session._mulligan_state),
            "mode_state": {
                "oil": {pid: player.mc_oil_counters for pid, player in game_state.players.items()},
                "oil_to_lose": mc.OIL_COUNTERS_TO_LOSE,
                "attack": {obj.id: mc._mob_attack_power(obj, game_state) for obj in mobs},
                "avatar": {
                    pid: {"attack": mc.avatar_hit(game_state, pid), "armor": mc.avatar_armor(game_state, pid)}
                    for pid in game_state.players
                },
                "legal": legal,
            },
        }
