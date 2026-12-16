"""
Server-side Hearthstone mode adapter: action dispatch, the game log built from
engine events, and the hero-power queries. The game loop is the base one.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter, log_entry, pipeline_log_line

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


class HearthstoneModeAdapter(ModeAdapter):
    """Hearthstone adapter."""

    action_prefix = "HS"
    timeout_action = "HS_END_TURN"
    end_turn_actions = frozenset({"HS_END_TURN"})

    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.hearthstone_adapter import HearthstoneAIAdapter

        if session.ai_profiles_by_player:
            first_profile = next(iter(session.ai_profiles_by_player.values()))
            difficulty = first_profile.get("difficulty", session.ai_difficulty or "medium")
        else:
            difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()

        ai_adapter = HearthstoneAIAdapter(difficulty=difficulty)

        # Per-player difficulty overrides for bot-vs-bot
        for pid, profile in session.ai_profiles_by_player.items():
            player_diff = profile.get("difficulty", difficulty)
            ai_adapter.player_difficulties[pid] = player_diff

        session.game.set_hearthstone_ai_handler(ai_adapter)

        # Detach ultra-AI seats from the engine's AI sets so they route through
        # human_action_handler (resolved by the /action endpoint).
        session.detach_ultra_from_engine_ai_sets()

        # Wire human action handler for HS mode with humans OR ultra AIs.
        if session.human_players or session.has_ultra_ai:
            session.game.turn_manager.human_action_handler = (
                lambda pid, gs: self.get_human_action(session, pid, gs)
            )

    async def handle_action(
        self,
        session: "GameSession",
        request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        """Handle a Hearthstone action: check the turn and the fields, then submit."""
        # Validate it's this player's turn
        active_player = session.game.get_active_player()
        if request.player_id != active_player:
            return False, "Not your turn"

        # Build HS action dict from the request: every target id, flattened
        # (the play), and the first one (the Hero Power and the attack).
        targets = [tid for group in request.targets or [] for tid in group]
        target_id = targets[0] if targets else None

        # Validate attack has required fields
        if request.action_type == "HS_ATTACK":
            if not request.source_id:
                return False, "Attack requires an attacker (source_id)"
            if not target_id:
                return False, "Attack requires a target"
        elif request.action_type == "HS_ATTUNE_CARD":
            if not request.card_id:
                return False, "Attune requires a card_id from hand"

        action_dict = {
            "action_type": request.action_type,
            "card_id": request.card_id,
            "attacker_id": request.source_id,  # source_id used for attacker
            "target_id": target_id,
            "targets": targets,
        }
        # A Choose One option and a minion's board place, as the engine reads them.
        if request.choice is not None:
            action_dict["choice"] = request.choice
        if request.slot is not None:
            action_dict["slot"] = request.slot

        return await self.submit_human_action(session, request, action_dict)

    # --- Game log -----------------------------------------------------------
    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """Both seats' minions played, spells cast, attacks, damage, deaths,
        hero powers and secrets. A secret is logged without its name: the
        other seat cannot see it."""
        from src.engine.types import CardType, EventStatus, EventType, ZoneType

        if event.status != EventStatus.RESOLVED:
            return None
        state = session.game.state
        payload = event.payload or {}
        kind = event.type.name.lower()

        if event.type == EventType.HERO_POWER_ACTIVATE:
            power = state.objects.get(payload.get("hero_power_id"))
            player = payload.get("player") or (power.controller if power else None)
            if power is None:
                return None
            name = session.player_names.get(player, "A player")
            return log_entry(session, f"{name} used {power.name}.", kind, player,
                             icon="ability", card_ids=[power.id])

        if event.type == EventType.ZONE_CHANGE:
            obj = state.objects.get(payload.get("object_id"))
            moved = (payload.get("from_zone_type"), payload.get("to_zone_type"))
            if obj is not None and moved == (ZoneType.HAND, ZoneType.BATTLEFIELD):
                name = session.player_names.get(obj.controller, "A player")
                types = obj.characteristics.types
                if CardType.SECRET in types:
                    return log_entry(session, f"{name} set a secret.", kind, obj.controller, icon="set")
                if CardType.WEAPON in types:
                    return log_entry(session, f"{name} equipped {obj.name}.", kind, obj.controller,
                                     icon="play", card_ids=[obj.id])

        return pipeline_log_line(session, event)

    # --- Client state -------------------------------------------------------
    def client_fields(
        self,
        session: "GameSession",
        game_state: Any,
        viewer_id: Optional[str],
    ) -> dict[str, Any]:
        """The battlefield without the secrets ``viewer_id`` may not see, and
        each seat's hero, class, secret count and weapon in ``mode_state``.

        A secret goes only to its controller; a spectator (``viewer_id`` None)
        gets none. Every viewer gets every seat's secret count.
        """
        from src.engine.types import CardType

        game = session.game
        battlefield = []
        seats = {
            pid: {"hero_name": None, "hero_class": None, "secrets": 0, "weapon_id": None}
            for pid in game_state.players
        }
        for obj in game.get_battlefield():
            if game.mode_adapter.excludes_from_battlefield_serialization(obj):
                continue
            types = obj.characteristics.types
            seat = seats.get(obj.controller)
            if CardType.SECRET in types:
                if seat is not None:
                    seat["secrets"] += 1
                if obj.controller != viewer_id:
                    continue
            elif CardType.WEAPON in types and seat is not None:
                seat["weapon_id"] = obj.id
            battlefield.append(session._serialize_permanent(obj))

        for pid, player in game_state.players.items():
            hero = game_state.objects.get(player.hero_id) if player.hero_id else None
            if hero is not None:
                seats[pid]["hero_name"] = hero.name
                seats[pid]["hero_class"] = next(iter(sorted(hero.characteristics.subtypes)), None)

        return {"battlefield": battlefield, "mode_state": {"seats": seats}}

    # --- Hero power queries ----------------------------------------------
    def get_hero_power_name(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.name if hp else None

    def get_hero_power_cost(self, session: "GameSession", player: Any) -> int:
        from src.engine.hearthstone_cost import effective_cost

        hp = session.game.state.objects.get(player.hero_power_id) if player.hero_power_id else None
        if hp is None:
            return 2
        return effective_cost(hp, player.id, session.game.state)

    def get_hero_power_text(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.card_def.text if hp and hp.card_def else None
