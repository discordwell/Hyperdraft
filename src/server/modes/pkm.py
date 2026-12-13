"""
Server-side Pokemon mode adapter.

Encapsulates the Pokemon game loop, human-action handling, action dispatch,
action logging, and Pokemon-specific card serialization.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter, log_entry, zone_entry

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import CardData, PlayerActionRequest


# Each Pokemon log line's icon, by its event type.
_ICONS = {
    "turn_start": "turn", "turn_end": "turn", "attack": "attack", "play_basic": "play",
    "trainer": "cast", "evolution": "play", "energy": "play", "play": "play",
    "ability": "ability", "ko": "death",
}


def _line(session: "GameSession", text: str, event_type: str, player: Optional[str], *,
          card_ids=(), amount: Optional[int] = None) -> GameLogEntry:
    return log_entry(session, text, event_type, player, icon=_ICONS.get(event_type, ""),
                     card_ids=card_ids, amount=amount)


class PokemonModeAdapter(ModeAdapter):
    """Pokemon adapter."""

    action_prefix = "PKM"
    timeout_action = "PKM_END_TURN"
    end_turn_actions = frozenset({"PKM_END_TURN"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.pokemon_adapter import PokemonAIAdapter

        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get(
                "difficulty",
                session.ai_difficulty or PokemonAIAdapter.DEFAULT_DIFFICULTY,
            )
        else:
            difficulty = session.ai_difficulty or PokemonAIAdapter.DEFAULT_DIFFICULTY
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        ai_adapter = PokemonAIAdapter(difficulty=difficulty)
        session.game.turn_manager.set_ai_handler(ai_adapter)

        # Detach ultra-AI seats so the Pokemon turn manager routes their turn
        # through human_action_handler (i.e. blocks waiting on /action).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler for Pokemon mode with humans OR ultra AIs.
        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )

        # Setup game (shuffle, draw 7, mulligans, prizes, coin flip)
        await session.game.turn_manager.setup_game()

    def on_human_prompt(self, session: "GameSession", player_id: str) -> None:
        """Log the turn's start when the human is first prompted in it."""
        turn = session.game.turn_manager.turn_number if hasattr(session.game.turn_manager, "turn_number") else 0
        player_name = session.player_names.get(player_id, "Player")
        # Only log if this is a new turn (avoid double-logging)
        if (
            not session._game_log
            or session._game_log[-1].turn != turn
            or session._game_log[-1].event_type != "turn_start"
        ):
            self.add_log(session, f"Turn {turn} - {player_name}'s turn.", "turn_start", player_id)

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Handle a Pokemon-specific player action."""
        active_player = session.game.get_active_player()
        if request.player_id != active_player:
            return False, "Not your turn"

        target_id = request.targets[0][0] if request.targets and request.targets[0] else None

        # Build Pokemon action dict matching pokemon_turn.py expectations
        action_dict: dict = {"action_type": request.action_type}

        if request.action_type == "PKM_PLAY_CARD":
            card_id = request.card_id
            if not card_id:
                return False, "PKM_PLAY_CARD requires card_id"

            card_obj = session.game.state.objects.get(card_id)
            if not card_obj:
                return False, "Card not found"

            from src.engine.types import CardType

            types = card_obj.characteristics.types
            if CardType.POKEMON in types:
                stage = card_obj.card_def.evolution_stage if card_obj.card_def else "Basic"
                if stage == "Basic":
                    action_dict = {"action_type": "PKM_PLAY_BASIC", "card_id": card_id}
                else:
                    action_dict = {"action_type": "PKM_EVOLVE", "card_id": card_id, "target_id": target_id}
            elif CardType.ITEM in types:
                action_dict = {"action_type": "PKM_PLAY_ITEM", "card_id": card_id}
            elif CardType.SUPPORTER in types:
                action_dict = {"action_type": "PKM_PLAY_SUPPORTER", "card_id": card_id}
            elif CardType.STADIUM in types:
                action_dict = {"action_type": "PKM_PLAY_STADIUM", "card_id": card_id}
            elif CardType.ENERGY in types:
                action_dict = {"action_type": "PKM_ATTACH_ENERGY", "energy_id": card_id, "target_id": target_id}
            else:
                return False, "Unknown card type for PKM_PLAY_CARD"

        elif request.action_type == "PKM_ATTACH_ENERGY":
            action_dict = {
                "action_type": "PKM_ATTACH_ENERGY",
                "energy_id": request.card_id,
                "target_id": target_id,
            }

        elif request.action_type == "PKM_ATTACK":
            attack_index = int(target_id) if target_id else 0
            action_dict = {
                "action_type": "PKM_ATTACK",
                "attack_index": attack_index,
            }

        elif request.action_type == "PKM_RETREAT":
            action_dict = {
                "action_type": "PKM_RETREAT",
                "bench_pokemon_id": target_id,
            }

        elif request.action_type == "PKM_EVOLVE":
            action_dict = {
                "action_type": "PKM_EVOLVE",
                "card_id": request.card_id,
                "target_id": request.source_id or target_id,
            }

        elif request.action_type == "PKM_USE_ABILITY":
            action_dict = {
                "action_type": "PKM_USE_ABILITY",
                "pokemon_id": request.source_id,
            }

        elif request.action_type == "PKM_END_TURN":
            action_dict = {"action_type": "PKM_END_TURN"}

        log = self._move_log(session, request, action_dict)
        ok, message = await self.submit_human_action(session, request, action_dict, log)

        # Check for KOs after attack resolves
        if ok and request.action_type == "PKM_ATTACK":
            self._check_and_log_kos(session)

        return ok, message

    # --- Logging helpers --------------------------------------------------

    def _move_log(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
        action_dict: dict,
    ) -> list[GameLogEntry]:
        """The log lines for a Pokemon move, read from the board before it is made."""
        objects = session.game.state.objects
        player_name = session.player_names.get(request.player_id, "Player")
        action = request.action_type
        pid = request.player_id
        target_id = request.targets[0][0] if request.targets and request.targets[0] else None

        if action == "PKM_END_TURN":
            return [_line(session, f"{player_name} ended their turn.", "turn_end", pid)]
        if action == "PKM_ATTACK":
            attack_idx = action_dict.get("attack_index", 0)
            active_zone = session.game.state.zones.get(f"active_spot_{pid}")
            atk_name = "?"
            if active_zone and active_zone.objects:
                active_obj = objects.get(active_zone.objects[0])
                if active_obj and active_obj.card_def:
                    attacks = getattr(active_obj.card_def, "attacks", []) or []
                    dmg = 0
                    if attack_idx < len(attacks):
                        atk_name = attacks[attack_idx].get("name", "?")
                        dmg = attacks[attack_idx].get("damage", 0)
                    atk_dmg = f" for {dmg}" if dmg else ""
                    return [_line(session, f"{active_obj.name} attacked with {atk_name}{atk_dmg}!", "attack", pid,
                                  card_ids=[active_obj.id], amount=dmg or None)]
            return [_line(session, f"{player_name} attacked with {atk_name}!", "attack", pid)]
        if action == "PKM_PLAY_CARD":
            card_obj = objects.get(request.card_id or "")
            card_name = card_obj.name if card_obj else "?"
            card_ids = [request.card_id]
            sub = action_dict.get("action_type", "")
            if sub == "PKM_PLAY_BASIC":
                return [_line(session, f"{player_name} played {card_name} to bench.", "play_basic", pid, card_ids=card_ids)]
            if sub in ("PKM_PLAY_ITEM", "PKM_PLAY_SUPPORTER", "PKM_PLAY_STADIUM"):
                return [_line(session, f"{player_name} played {card_name}.", "trainer", pid, card_ids=card_ids)]
            if sub == "PKM_EVOLVE":
                return [_line(session, f"{player_name} evolved into {card_name}.", "evolution", pid, card_ids=card_ids)]
            if sub == "PKM_ATTACH_ENERGY":
                return [_line(session, f"{player_name} attached {card_name}.", "energy", pid, card_ids=card_ids + [target_id])]
            return [_line(session, f"{player_name} played {card_name}.", "play", pid, card_ids=card_ids)]
        if action == "PKM_ATTACH_ENERGY":
            card_obj = objects.get(request.card_id or "")
            target_obj = objects.get(target_id or "") if target_id else None
            card_name = card_obj.name if card_obj else "Energy"
            target_name = target_obj.name if target_obj else "?"
            return [_line(session, f"{player_name} attached {card_name} to {target_name}.", "energy", pid,
                          card_ids=[request.card_id, target_id])]
        if action == "PKM_RETREAT":
            target_obj = objects.get(target_id or "") if target_id else None
            target_name = target_obj.name if target_obj else "?"
            return [_line(session, f"{player_name} retreated, promoting {target_name}.", "retreat", pid,
                          card_ids=[target_id])]
        if action == "PKM_EVOLVE":
            card_obj = objects.get(request.card_id or "")
            card_name = card_obj.name if card_obj else "?"
            return [_line(session, f"{player_name} evolved into {card_name}!", "evolution", pid,
                          card_ids=[request.card_id])]
        if action == "PKM_USE_ABILITY":
            source_obj = objects.get(request.source_id or "")
            ability_name = "?"
            if source_obj and source_obj.card_def:
                ability = getattr(source_obj.card_def, "ability", None)
                if ability:
                    ability_name = ability.get("name", "?")
            return [_line(session, f"{player_name} used {ability_name}.", "ability", pid,
                          card_ids=[request.source_id])]
        return []

    def _check_and_log_kos(self, session: "GameSession") -> None:
        """Check for Pokemon with lethal damage and log KO entries."""
        for pid in session.game.state.players:
            active_zone = session.game.state.zones.get(f"active_spot_{pid}")
            if active_zone:
                for obj_id in active_zone.objects:
                    obj = session.game.state.objects.get(obj_id)
                    if obj and obj.state:
                        hp = getattr(obj.card_def, "hp", 0) if obj.card_def else 0
                        dmg = getattr(obj.state, "damage_counters", 0) * 10
                        if hp > 0 and dmg >= hp:
                            session._game_log.append(
                                _line(session, f"{obj.name} was knocked out!", "ko", pid, card_ids=[obj.id])
                            )

    def add_log(
        self,
        session: "GameSession",
        text: str,
        event_type: str,
        player: Optional[str] = None,
    ) -> None:
        """Add an entry to the Pokemon game log."""
        session._game_log.append(_line(session, text, event_type, player))

    # --- Serialization ----------------------------------------------------

    def serialize_card(self, session: "GameSession", obj: Any, **kwargs: Any) -> "CardData":
        """Serialize a Pokemon game object to CardData with Pokemon-specific fields."""
        card_data = session._serialize_card(obj)

        # Add Pokemon-specific fields from card definition
        card_def = obj.card_def
        if card_def:
            card_data.hp = getattr(card_def, "hp", None)
            card_data.pokemon_type = getattr(card_def, "pokemon_type", None)
            card_data.evolution_stage = getattr(card_def, "evolution_stage", None)
            card_data.weakness_type = getattr(card_def, "weakness_type", None)
            card_data.resistance_type = getattr(card_def, "resistance_type", None)
            card_data.retreat_cost = getattr(card_def, "retreat_cost", 0)
            card_data.is_ex = getattr(card_def, "is_ex", False)
            card_data.prize_count = getattr(card_def, "prize_count", 1)
            card_data.image_url = getattr(card_def, "image_url", None)

            # Serialize attacks
            raw_attacks = getattr(card_def, "attacks", []) or []
            card_data.attacks = []
            for atk in raw_attacks:
                attack_data = {
                    "name": atk.get("name", "?"),
                    "damage": atk.get("damage", 0),
                    "text": atk.get("text", ""),
                    "cost": atk.get("cost", []),
                }
                card_data.attacks.append(attack_data)

            # Serialize ability
            ability = getattr(card_def, "ability", None)
            if ability:
                card_data.ability_name = ability.get("name")
                card_data.ability_text = ability.get("text")

        # Add runtime state from ObjectState
        state = obj.state if obj.state else None
        if state:
            card_data.damage_counters = getattr(state, "damage_counters", 0)
            card_data.status_conditions = list(getattr(state, "status_conditions", set()))

            # Attached energy: resolve energy type codes
            attached_ids = getattr(state, "attached_energy", []) or []
            energy_types = []
            for eid in attached_ids:
                energy_obj = session.game.state.objects.get(eid)
                if energy_obj and energy_obj.card_def:
                    energy_types.append(getattr(energy_obj.card_def, "pokemon_type", "C") or "C")
                else:
                    energy_types.append("C")
            card_data.attached_energy = energy_types

            # Attached tool
            tool_id = getattr(state, "attached_tool", None)
            if tool_id:
                tool_obj = session.game.state.objects.get(tool_id)
                if tool_obj:
                    card_data.attached_tool_name = tool_obj.name

        return card_data

    # --- Client state -----------------------------------------------------

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """Active spots, benches, the Stadium, and the hand with Pokemon fields."""
        active_pokemon: dict = {}
        bench: dict = {}
        for pid in game_state.players:
            active_zone = game_state.zones.get(f"active_spot_{pid}")
            if active_zone and active_zone.objects:
                obj = zone_entry(game_state, active_zone.objects[0])
                active_pokemon[pid] = self.serialize_card(session, obj) if obj else None
            else:
                active_pokemon[pid] = None

            bench[pid] = []
            bench_zone = game_state.zones.get(f"bench_{pid}")
            if bench_zone:
                for entry in bench_zone.objects:
                    obj = zone_entry(game_state, entry)
                    if obj:
                        bench[pid].append(self.serialize_card(session, obj))

        stadium_card = None
        stadium_zone = game_state.zones.get("stadium_zone")
        if stadium_zone and stadium_zone.objects:
            obj = zone_entry(game_state, stadium_zone.objects[0])
            stadium_card = self.serialize_card(session, obj) if obj else None

        hand = []
        if viewer_id:
            hand = [self.serialize_card(session, obj) for obj in session.game.get_hand(viewer_id)]

        return {
            "active_pokemon": active_pokemon,
            "bench": bench,
            "stadium_card": stadium_card,
            "hand": hand,
        }
