"""
Hyperdraft AI Heuristics

Quick decision-making rules that don't require deep calculation.
These are fast evaluations used for common situations.
"""

from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from src.engine import GameState, GameObject


class Heuristics:
    """
    Quick heuristics for common MTG decisions.

    These provide fast answers for situations where deep calculation
    isn't necessary or would be overkill.
    """

    @staticmethod
    def get_best_target(
        targets: list[str],
        state: 'GameState',
        prefer_creatures: bool = True
    ) -> Optional[str]:
        """
        Get the best target from a list of legal targets.

        Prefers:
        - Higher value creatures
        - Threats over utility creatures
        - Players if no good creature targets
        """
        if not targets:
            return None

        best_target = None
        best_value = -1

        for target_id in targets:
            # Check if it's a player
            player = state.players.get(target_id)
            if player:
                if not prefer_creatures:
                    return target_id  # Player is best target for damage
                continue

            # Check if it's an object
            obj = state.objects.get(target_id)
            if obj:
                value = Heuristics._target_value(obj, state)
                if value > best_value:
                    best_value = value
                    best_target = target_id

        # Return best creature target, or first player if no creatures
        if best_target:
            return best_target

        # Fallback to first target
        return targets[0]

    # Helper methods

    @staticmethod
    def _creature_combat_value(creature: 'GameObject', state: 'GameState') -> float:
        """Evaluate a creature's combat value (power + toughness + abilities)."""
        from src.engine import get_power, get_toughness, has_ability

        power = get_power(creature, state)
        toughness = get_toughness(creature, state)

        value = power + toughness

        # Ability bonuses
        if has_ability(creature, 'flying', state):
            value += 1.5
        if has_ability(creature, 'trample', state):
            value += 0.5
        if has_ability(creature, 'deathtouch', state):
            value += 2.0
        if has_ability(creature, 'lifelink', state):
            value += 1.0
        if has_ability(creature, 'vigilance', state):
            value += 0.5
        if has_ability(creature, 'first_strike', state):
            value += 1.0
        if has_ability(creature, 'double_strike', state):
            value += power  # Double power effectively
        if has_ability(creature, 'hexproof', state):
            value += 1.5
        if has_ability(creature, 'indestructible', state):
            value += 3.0

        # Mana ability bonus - creatures that tap for mana are valuable
        if Heuristics._has_mana_ability(creature):
            value += 2.0  # Mana dorks are worth ~2 extra value

        return value

    @staticmethod
    def _target_value(obj: 'GameObject', state: 'GameState') -> float:
        """Evaluate how valuable a target is (higher = better to target)."""
        from src.engine import CardType

        value = 0.0

        if CardType.CREATURE in obj.characteristics.types:
            value = Heuristics._creature_combat_value(obj, state)
        elif CardType.ENCHANTMENT in obj.characteristics.types:
            value = 2.0  # Enchantments are often high value
        elif CardType.ARTIFACT in obj.characteristics.types:
            value = 1.5
        elif CardType.PLANESWALKER in obj.characteristics.types:
            value = 4.0  # Planeswalkers are high priority

        # Bonus for cards that are tapped (easier to kill)
        if obj.state.tapped:
            value += 0.5

        return value

    @staticmethod
    def _has_mana_ability(card: 'GameObject') -> bool:
        """Check if a card has a mana-producing ability."""
        if not card.card_def or not card.card_def.text:
            return False

        text = card.card_def.text.lower()

        # Common mana ability patterns
        mana_patterns = [
            '{t}: add {',      # {T}: Add {G}
            '{t}: add one',    # {T}: Add one mana of any color
            'tap: add',        # Tap: Add {G}
            'for mana',        # "tap for mana"
            'add one mana',    # Add one mana
            'add {c}',         # Add colorless
            'add {w}', 'add {u}', 'add {b}', 'add {r}', 'add {g}',
        ]

        for pattern in mana_patterns:
            if pattern in text:
                return True

        return False
