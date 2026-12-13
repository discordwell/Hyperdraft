"""
Server-side Hearthstone mode adapter.

Encapsulates the HS game loop, human-action handling, action dispatch, and
hero-power query helpers that used to live on GameSession.
"""

from __future__ import annotations

import re
from typing import TYPE_CHECKING, Any, Optional

from .base import ModeAdapter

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

        # Build HS action dict from the request
        target_id = request.targets[0][0] if request.targets and request.targets[0] else None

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
        }

        return await self.submit_human_action(session, request, action_dict)

    # --- Hero power queries ----------------------------------------------
    def get_hero_power_name(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.name if hp else None

    def get_hero_power_cost(self, session: "GameSession", player: Any) -> int:
        if not player.hero_power_id:
            return 2
        hp = session.game.state.objects.get(player.hero_power_id)
        if hp and hp.characteristics.mana_cost:
            nums = re.findall(r"\{(\d+)\}", hp.characteristics.mana_cost)
            return sum(int(n) for n in nums) if nums else 2
        return 2

    def get_hero_power_text(self, session: "GameSession", player: Any) -> Optional[str]:
        if not player.hero_power_id:
            return None
        hp = session.game.state.objects.get(player.hero_power_id)
        return hp.card_def.text if hp and hp.card_def else None
