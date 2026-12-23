"""
Ultra AI Strategy

Plays the deck through an archetype pilot (aggro, control or midrange) chosen
from its layers' deck archetype and matchup role, and adds layer bonuses to
the pilot's action scores.
"""

from typing import TYPE_CHECKING

from .base import AIStrategy
from .aggro import AggroStrategy
from .control import ControlStrategy
from .midrange import MidrangeStrategy

if TYPE_CHECKING:
    from src.engine import GameState, LegalAction, AttackDeclaration, BlockDeclaration
    from src.ai.evaluator import BoardEvaluator
    from src.ai.layers import CardLayers


class UltraStrategy(AIStrategy):
    """
    Layer-aware strategy: an archetype pilot plus deck and matchup nudges.

    The layers come from ``AIEngine.prepare_for_match``.
    """

    def __init__(self):
        super().__init__()
        self._pilot_aggro = AggroStrategy()
        self._pilot_control = ControlStrategy()
        self._pilot_midrange = MidrangeStrategy()

    @property
    def name(self) -> str:
        return "Ultra"

    @property
    def reactivity(self) -> float:
        # Use deck + matchup context to drive "hold up mana" behavior.
        pilot = self._get_pilot_strategy()
        return pilot.reactivity

    def evaluate_action(
        self,
        action: 'LegalAction',
        state: 'GameState',
        evaluator: 'BoardEvaluator',
        player_id: str
    ) -> float:
        """The pilot's score plus layer bonuses for the card being cast."""
        pilot = self._get_pilot_strategy()
        base = pilot.evaluate_action(action, state, evaluator, player_id)

        if not action.card_id:
            return base

        card = state.objects.get(action.card_id)
        if not card:
            return base

        layers = self.get_layers(card.name)
        if not layers:
            return base

        # Add layer-aware bonuses on top of the archetype pilot score.
        return base + self._layer_bonus(action, state, evaluator, player_id, card, layers)

    def _get_pilot_strategy(self) -> AIStrategy:
        """
        Pick a baseline pilot strategy from our deck + matchup role.

        Ultra should feel like it's actually piloting the deck, not just
        maxing generic heuristics.
        """
        # Matchup role should override deck archetype when available.
        role = (getattr(self._matchup_analysis, "our_role", "") or "").strip().lower()
        if role == "control":
            return self._pilot_control
        if role == "beatdown":
            return self._pilot_aggro

        archetype = (getattr(self._deck_analysis, "archetype", "") or "").strip().lower()
        if archetype == "control":
            return self._pilot_control
        if archetype == "aggro":
            return self._pilot_aggro
        if archetype == "tempo":
            # Tempo plays proactive threats while keeping interaction up.
            return self._pilot_midrange
        if archetype == "combo":
            return self._pilot_midrange
        return self._pilot_midrange

    def _layer_bonus(
        self,
        action: 'LegalAction',
        state: 'GameState',
        evaluator: 'BoardEvaluator',
        player_id: str,
        card,
        layers: 'CardLayers',
    ) -> float:
        """
        Convert layer data into an additive adjustment.

        Keep these bonuses modest: the base pilot strategy already captures
        generic MTG heuristics; layers provide deck- and matchup-specific nudges.
        """
        from src.engine import ActionType

        if action.type != ActionType.CAST_SPELL:
            return 0.0

        bonus = 0.0
        turn = state.turn_number if hasattr(state, "turn_number") else 1

        board = evaluator.evaluate(player_id)
        behind = board < -0.2
        ahead = board > 0.2

        # === Layer 1: Card strategy ===
        cs = layers.card_strategy

        # Base priority becomes a gentle additive term.
        bonus += (cs.base_priority - 0.5) * 0.8

        # Timing nudges.
        if cs.timing == "early":
            bonus += 0.15 if turn <= 3 else -0.05
        elif cs.timing == "late":
            bonus += 0.15 if turn >= 5 else -0.05
        elif cs.timing == "reactive":
            if hasattr(state, "stack") and state.stack:
                bonus += 0.25
            else:
                bonus -= 0.05

        # Role nudges based on pressure.
        if cs.role == "removal":
            if behind:
                bonus += 0.25
            elif ahead:
                bonus -= 0.05
        elif cs.role in ("threat", "finisher"):
            if ahead:
                bonus += 0.15
            elif behind:
                bonus -= 0.10

        # === Layer 2: Deck role ===
        if layers.deck_role:
            dr = layers.deck_role
            bonus += (dr.role_weight - 1.0) * 0.6

            if dr.is_key_card:
                bonus += 0.15

            if dr.curve_slot and turn == dr.curve_slot:
                bonus += 0.10
            elif dr.curve_slot and turn + 2 < dr.curve_slot:
                # Avoid firing off slow cards far ahead of schedule.
                bonus -= 0.05

            # Synergy: if any synergy card is currently on board or in hand, bump.
            if dr.synergy_cards:
                synergy_hits = 0
                synergy_names = set(dr.synergy_cards)

                # Battlefield
                battlefield = state.zones.get("battlefield")
                if battlefield:
                    for obj_id in battlefield.objects:
                        obj = state.objects.get(obj_id)
                        if obj and obj.controller == player_id and obj.name in synergy_names:
                            synergy_hits += 1
                            if synergy_hits >= 2:
                                break

                # Hand
                hand_zone = state.zones.get(f"hand_{player_id}")
                if hand_zone and synergy_hits < 2:
                    for obj_id in hand_zone.objects:
                        obj = state.objects.get(obj_id)
                        if obj and obj.name in synergy_names:
                            synergy_hits += 1
                            if synergy_hits >= 2:
                                break

                bonus += min(0.20, synergy_hits * 0.10)

        # === Layer 3: Matchup guide ===
        if layers.matchup_guide:
            mg = layers.matchup_guide
            bonus += (mg.priority_modifier - 1.0) * 0.5

            opponent_id = self._get_opponent_id(player_id, state)
            opp_board = self._get_opponent_board_names(state, opponent_id)

            # If we're supposed to save this for key threats and none are present,
            # we should slightly prefer holding it unless we're under pressure.
            if mg.save_for:
                save_for = set(mg.save_for)
                present = bool(opp_board & save_for)
                if present:
                    bonus += 0.25
                elif cs.role == "removal" and not behind:
                    bonus -= 0.15

            # If all visible opposing permanents are "don't bother" targets, nudge down.
            if mg.dont_use_on and opp_board:
                dont = set(mg.dont_use_on)
                if opp_board.issubset(dont):
                    bonus -= 0.15

        # MatchupAnalysis: if we see a listed threat on board, weight interaction up.
        if self._matchup_analysis and cs.role == "removal":
            opponent_id = self._get_opponent_id(player_id, state)
            opp_board = self._get_opponent_board_names(state, opponent_id)
            threats = set(getattr(self._matchup_analysis, "their_threats", []) or [])
            if threats and opp_board & threats:
                bonus += 0.25

        return bonus

    def plan_attacks(
        self,
        state: 'GameState',
        player_id: str,
        evaluator: 'BoardEvaluator',
        legal_attackers: list[str]
    ) -> list['AttackDeclaration']:
        """Plan attacks using layer knowledge."""
        from src.engine import AttackDeclaration, has_ability

        pilot = self._get_pilot_strategy()
        attacks = pilot.plan_attacks(state, player_id, evaluator, legal_attackers)
        role = (getattr(self._matchup_analysis, "our_role", "") or evaluator.detect_role(player_id)).lower()

        if role == "beatdown" and evaluator.analyze(player_id).crack_back_risk < 0.6:
            attacked = {a.attacker_id for a in attacks}
            opponent_id = self._get_opponent_id(player_id, state)
            for attacker_id in legal_attackers:
                if attacker_id in attacked:
                    continue
                attacker = state.objects.get(attacker_id)
                if not attacker:
                    continue
                if evaluator._has_ability(attacker, "flying", "unblockable", "haste", "trample"):
                    attacks.append(AttackDeclaration(
                        attacker_id=attacker_id,
                        defending_player_id=opponent_id,
                        is_attacking_planeswalker=False,
                    ))

        elif role == "control" and evaluator.analyze(player_id).crack_back_risk > 0.3:
            filtered = []
            for attack in attacks:
                attacker = state.objects.get(attack.attacker_id)
                if attacker and has_ability(attacker, "vigilance", state):
                    filtered.append(attack)
            attacks = filtered

        return attacks

    def plan_blocks(
        self,
        state: 'GameState',
        player_id: str,
        evaluator: 'BoardEvaluator',
        attackers: list['AttackDeclaration'],
        legal_blockers: list[str]
    ) -> list['BlockDeclaration']:
        """Plan blocks using layer knowledge."""
        pilot = self._get_pilot_strategy()
        blocks = pilot.plan_blocks(state, player_id, evaluator, attackers, legal_blockers)
        if blocks or not attackers or not legal_blockers:
            return blocks

        player = state.players.get(player_id)
        if not player:
            return blocks

        # Ultra fallback: if the pilot declines blocks but incoming damage is
        # lethal, find the highest-value single block available.
        from src.engine import BlockDeclaration, get_power

        incoming = sum(
            max(0, get_power(state.objects.get(a.attacker_id), state))
            for a in attackers
            if state.objects.get(a.attacker_id)
        )
        if incoming < player.life:
            return blocks

        best = None
        best_score = -999.0
        for attack in attackers:
            attacker = state.objects.get(attack.attacker_id)
            if not attacker:
                continue
            for blocker_id in legal_blockers:
                blocker = state.objects.get(blocker_id)
                if not blocker or not evaluator._can_block_attacker(blocker, attacker):
                    continue
                score = evaluator.target_threat_value(attacker.id, player_id) - evaluator._creature_value(blocker)
                if evaluator._has_ability(blocker, "deathtouch"):
                    score += 5
                if score > best_score:
                    best_score = score
                    best = BlockDeclaration(blocker_id=blocker_id, blocking_attacker_id=attack.attacker_id)
        return [best] if best else blocks

    def trace_metadata(self) -> dict:
        """Ultra telemetry for AI traces."""
        return {
            "strategy": "Ultra",
            "pilot": self._get_pilot_strategy().name,
        }

    # === Helper Methods ===

    def _get_opponent_board_names(self, state: 'GameState', opponent_id: str) -> set:
        """Get names of all opponent permanents."""
        names = set()
        battlefield = state.zones.get('battlefield')
        if battlefield:
            for obj_id in battlefield.objects:
                obj = state.objects.get(obj_id)
                if obj and obj.controller == opponent_id:
                    names.add(obj.name)
        return names
