"""
Hearthstone AI Adapter

Adapts the existing AIEngine to work with Hearthstone's turn-based gameplay.
Translates between Hearthstone game state and AI decision-making.

Supports difficulty levels (easy, medium, hard, ultra) with progressively
smarter board evaluation, lethal detection, synergy scoring, and targeting.
"""
import re
import random
from typing import Optional, TYPE_CHECKING

from .engine import AIEngine
from src.engine.hearthstone_cost import effective_cost, printed_cost
from src.engine.hearthstone_play import attack, play_card, play_refusal, use_hero_power
from src.engine.hearthstone_targets import legal_targets
from src.engine.types import CardType, ZoneType

if TYPE_CHECKING:
    from src.engine.types import GameState, Event, GameObject


class HearthstoneAIAdapter:
    """
    Adapter that lets AIEngine play Hearthstone.

    Handles turn execution for AI players in Hearthstone mode:
    1. Play cards from hand (following mana curve)
    2. Use hero power if beneficial
    3. Attack with minions (face vs trade decisions)
    4. End turn
    """

    # Hearthstone-specific difficulty settings
    HS_DIFFICULTY_SETTINGS = {
        'random': {
            'random_factor': 1.0,
            'mistake_chance': 0.65,
            'use_board_eval': False,
            'use_lethal_calc': False,
            'use_smart_targeting': False,
            'use_synergy_scoring': False,
            'use_smart_hero_power': False,
            'use_archetype_detect': False,
            'use_lethal_prevention': False,
            'use_lethal_first_plays': False,
        },
        'easy': {
            'random_factor': 0.4,
            'mistake_chance': 0.25,
            'use_board_eval': False,
            'use_lethal_calc': False,
            'use_smart_targeting': False,
            'use_synergy_scoring': False,
            'use_smart_hero_power': False,
            'use_archetype_detect': False,
            'use_lethal_prevention': False,
            'use_lethal_first_plays': False,
        },
        'medium': {
            'random_factor': 0.15,
            'mistake_chance': 0.10,
            'use_board_eval': True,
            'use_lethal_calc': False,
            'use_smart_targeting': False,
            'use_synergy_scoring': False,
            'use_smart_hero_power': False,
            'use_archetype_detect': False,
            'use_lethal_prevention': False,
            'use_lethal_first_plays': False,
        },
        'hard': {
            'random_factor': 0.05,
            'mistake_chance': 0.02,
            'use_board_eval': True,
            'use_lethal_calc': True,
            'use_smart_targeting': True,
            'use_synergy_scoring': True,
            'use_smart_hero_power': True,
            'use_archetype_detect': False,
            'use_lethal_prevention': True,
            'use_lethal_first_plays': True,
        },
        'ultra': {
            'random_factor': 0.0,
            'mistake_chance': 0.0,
            'use_board_eval': True,
            'use_lethal_calc': True,
            'use_smart_targeting': True,
            'use_synergy_scoring': True,
            'use_smart_hero_power': True,
            'use_archetype_detect': True,
            'use_lethal_prevention': True,
            'use_lethal_first_plays': True,
        },
    }

    def __init__(self, ai_engine: Optional[AIEngine] = None, difficulty: str = "medium"):
        engine_difficulty = difficulty if difficulty in AIEngine.DIFFICULTY_SETTINGS else "medium"
        self.ai_engine = ai_engine or AIEngine(difficulty=engine_difficulty)
        self.difficulty = difficulty
        # Per-player difficulty overrides (for bot-vs-bot with different difficulties)
        self.player_difficulties: dict[str, str] = {}
        # Optional per-player pilot styles for tournament harnesses. These are
        # strategic hints, not deck labels.
        self.player_archetypes: dict[str, str] = {}
        # Cache for deck archetype detection (computed once per player per game)
        self._cached_archetype: dict[str, str] = {}
        # Per-turn survival mode cache: {player_id: (turn_number, is_survival)}
        self._survival_cache: dict[str, tuple[int, bool]] = {}

    def _get_difficulty(self, player_id: str = None) -> str:
        """Get difficulty for a specific player, falling back to default."""
        if player_id and player_id in self.player_difficulties:
            return self.player_difficulties[player_id]
        return self.difficulty

    def _get_hs_settings(self, player_id: str = None) -> dict:
        """Get HS difficulty settings for a player."""
        diff = self._get_difficulty(player_id)
        return self.HS_DIFFICULTY_SETTINGS.get(diff, self.HS_DIFFICULTY_SETTINGS['medium'])

    def _is_ultra(self, player_id: str = None) -> bool:
        """True when this player is running Ultra difficulty."""
        return self._get_difficulty(player_id) == 'ultra'

    def set_player_archetype(self, player_id: str, archetype: str) -> None:
        """Force a named pilot style for one player."""
        normalized = (archetype or "").lower()
        if normalized not in {"aggro", "control", "midrange"}:
            raise ValueError(f"Unknown Hearthstone pilot archetype: {archetype!r}")
        self.player_archetypes[player_id] = normalized
        self._cached_archetype.pop(player_id, None)

    def _get_forced_archetype(self, player_id: str = None) -> Optional[str]:
        if not player_id:
            return None
        return self.player_archetypes.get(player_id)

    # ─── Turn Execution ─────────────────────────────────────────

    async def take_turn(self, player_id: str, game_state: 'GameState', game) -> list['Event']:
        """
        Execute a full Hearthstone turn for the AI.

        Args:
            player_id: The AI player's ID
            game_state: Current game state
            game: The Game instance (for actions)

        Returns:
            List of events generated during the turn
        """
        events = []
        settings = self._get_hs_settings(player_id)

        # Early hero power: draw effects (Life Tap) should fire before card plays
        if settings['use_smart_hero_power'] and self._should_use_hero_power_early(game_state, player_id):
            power_events = await self._use_hero_power(player_id, game_state, game)
            events.extend(power_events)
            if hasattr(game, 'turn_manager') and hasattr(game.turn_manager, '_check_state_based_actions'):
                await game.turn_manager._check_state_based_actions()
            if game.is_game_over():
                return events

        # Hybrid variants (e.g. Frierenrift) can require manual mana growth via attune.
        if self._should_attune(game_state, player_id):
            attune_card_id = self._choose_card_to_attune(game_state, player_id, game)
            if attune_card_id:
                await game.attune_card(player_id, attune_card_id)
                if hasattr(game, 'turn_manager') and hasattr(game.turn_manager, '_check_state_based_actions'):
                    await game.turn_manager._check_state_based_actions()
                if game.is_game_over():
                    return events

        # Play cards phase (safety limit prevents infinite loops)
        max_plays = 15
        for _ in range(max_plays):
            if not self._should_continue_playing(game_state, player_id):
                break
            card_action = self._choose_card_to_play(game_state, player_id, game)
            if not card_action:
                break
            play_events = await self._execute_card_play(card_action, game_state, game)
            if not play_events:  # the rule refused the play
                break
            events.extend(play_events)
            # Stop immediately if someone died mid-turn
            if game.is_game_over():
                return events

        # Hero power phase (use leftover mana for hero power)
        if self._should_use_hero_power(game_state, player_id):
            power_events = await self._use_hero_power(player_id, game_state, game)
            events.extend(power_events)
            # Check SBAs after hero power (damage may kill hero/minions)
            if hasattr(game, 'turn_manager') and hasattr(game.turn_manager, '_check_state_based_actions'):
                await game.turn_manager._check_state_based_actions()
            if game.is_game_over():
                return events

            # After hero power, try to play more cards with remaining mana
            for _ in range(max_plays):
                if not self._should_continue_playing(game_state, player_id):
                    break
                card_action = self._choose_card_to_play(game_state, player_id, game)
                if not card_action:
                    break
                play_events = await self._execute_card_play(card_action, game_state, game)
                if not play_events:  # the rule refused the play
                    break
                events.extend(play_events)
                if game.is_game_over():
                    return events

        # Attack phase
        attack_events = await self._execute_attacks(player_id, game_state, game)
        events.extend(attack_events)

        return events

    def _should_attune(self, state: 'GameState', player_id: str) -> bool:
        """Whether this player can/should use the variant attune action this turn."""
        player = state.players.get(player_id)
        if not player:
            return False
        if not bool(getattr(player, 'manual_mana_growth', False)):
            return False

        per_turn = int(getattr(player, 'attunements_per_turn', 1) or 1)
        used = int(getattr(player, 'attunements_this_turn', 0) or 0)
        if used >= per_turn:
            return False

        hand_zone = state.zones.get(f'hand_{player_id}')
        return bool(hand_zone and hand_zone.objects)

    def _choose_card_to_attune(self, state: 'GameState', player_id: str, game) -> Optional[str]:
        """
        Pick the least-valuable card in hand to convert into a mana source.

        Heuristic:
        - Prefer expensive cards currently unplayable.
        - Keep high-impact playable cards when possible.
        """
        player = state.players.get(player_id)
        hand_zone = state.zones.get(f'hand_{player_id}')
        if not player or not hand_zone:
            return None

        available = int(player.mana_crystals_available)
        candidates: list[tuple[float, str]] = []

        for card_id in hand_zone.objects:
            card = state.objects.get(card_id)
            if not card:
                continue

            cost = self._get_mana_cost(card, state, player_id)
            play_score = self._score_card_play(card, state, player_id)
            playable_now = cost <= available

            # Higher attune_score => better attune target.
            attune_score = (cost * 3.0) - play_score
            if playable_now:
                attune_score -= 22.0
            candidates.append((attune_score, card_id))

        if not candidates:
            return None

        candidates.sort(key=lambda x: x[0], reverse=True)
        return candidates[0][1]

    def _should_continue_playing(self, state: 'GameState', player_id: str) -> bool:
        """Check if AI should try to play more cards."""
        player = state.players.get(player_id)
        if not player:
            return False

        # No mana left (but allow 0-cost cards like Wisp and Backstab)
        if player.mana_crystals_available < 0:
            return False

        # Hand is empty
        hand_zone = state.zones.get(f'hand_{player_id}')
        if not hand_zone or not hand_zone.objects:
            return False

        return True

    # ─── Card Play ───────────────────────────────────────────────

    def _choose_card_to_play(self, state: 'GameState', player_id: str, game) -> Optional[dict]:
        """
        Choose which card to play from hand.

        Returns dict with: {'card_id': str, 'targets': list}
        """
        player = state.players.get(player_id)
        if not player:
            return None

        hand_zone = state.zones.get(f'hand_{player_id}')
        if not hand_zone:
            return None

        playable_cards = []

        available_for_cards = player.mana_crystals_available

        # Check board limit for minions
        from src.engine.types import CardType
        board_full = False
        if state.game_mode == "hearthstone":
            battlefield = state.zones.get('battlefield')
            if battlefield:
                minion_count = sum(
                    1 for oid in battlefield.objects
                    if oid in state.objects
                    and state.objects[oid].controller == player_id
                    and CardType.MINION in state.objects[oid].characteristics.types
                )
                board_full = minion_count >= 7

        for card_id in hand_zone.objects:
            card = state.objects.get(card_id)
            if not card:
                continue

            # Skip minions if board is full
            if board_full and CardType.MINION in card.characteristics.types:
                continue

            # Check mana cost (accounting for hero power reservation and cost modifiers)
            cost = self._get_mana_cost(card, state, player_id)
            if cost > available_for_cards:
                continue

            # Skip a card the rule refuses with this bot's target and option
            # (no legal target, a Secret already in play).
            if self._refused(game, card, state, player_id):
                continue

            playable_cards.append({
                'card_id': card_id,
                'card': card,
                'cost': cost,
                'score': self._score_card_play(card, state, player_id)
            })

        if not playable_cards:
            return None

        coin_play = self._choose_coin_enabler(
            playable_cards,
            hand_zone.objects,
            available_for_cards,
            state,
            player_id,
            board_full,
            game,
        )
        if coin_play:
            return {
                'card_id': coin_play['card_id'],
                'card': coin_play['card'],
                'targets': []
            }

        # Apply difficulty-based noise to scores
        settings = self._get_hs_settings(player_id)
        if settings['random_factor'] > 0:
            for item in playable_cards:
                item['score'] += random.uniform(0, settings['random_factor'] * 50)

        # Sort by score (higher is better)
        playable_cards.sort(key=lambda x: x['score'], reverse=True)

        # Mistake chance: pick a suboptimal card
        if len(playable_cards) >= 2 and random.random() < settings['mistake_chance']:
            chosen = random.choice(playable_cards[1:])
        else:
            chosen = playable_cards[0]

        return {
            'card_id': chosen['card_id'],
            'card': chosen['card'],
            'targets': []  # TODO: Target selection
        }

    def _choose_coin_enabler(
        self,
        playable_cards: list[dict],
        hand_card_ids: list[str],
        available_mana: int,
        state: 'GameState',
        player_id: str,
        board_full: bool,
        game,
    ) -> Optional[dict]:
        """Play The Coin first when it unlocks a clearly better card this turn."""
        settings = self._get_hs_settings(player_id)
        if not settings.get('use_synergy_scoring'):
            return None

        from src.engine.types import CardType

        coin_action = next(
            (item for item in playable_cards if self._is_coin(item['card'])),
            None,
        )
        if not coin_action:
            return None

        best_current = max(
            (item['score'] for item in playable_cards if not self._is_coin(item['card'])),
            default=-999.0,
        )
        best_enabled = -999.0

        for card_id in hand_card_ids:
            card = state.objects.get(card_id)
            if not card or self._is_coin(card):
                continue
            if board_full and CardType.MINION in card.characteristics.types:
                continue

            cost = self._get_mana_cost(card, state, player_id)
            if cost != available_mana + 1:
                continue
            if self._refused(game, card, state, player_id, extra_mana=1):
                continue

            best_enabled = max(best_enabled, self._score_card_play(card, state, player_id))

        # Require a real improvement so Coin is not burned for marginal upgrades.
        if best_enabled >= best_current + 20.0:
            return coin_action
        return None

    def _is_coin(self, card: 'GameObject') -> bool:
        name = ''
        if card.card_def and card.card_def.name:
            name = card.card_def.name
        else:
            name = card.name
        return name.lower() == 'the coin'

    def _score_card_play(self, card: 'GameObject', state: 'GameState', player_id: str) -> float:
        """
        Score how good it is to play this card right now.

        Higher score = better play. Enhanced with synergy scoring at hard+.
        """
        score = 0.0
        settings = self._get_hs_settings(player_id)

        from src.engine.types import CardType

        # Base score: mana efficiency (play higher cost cards)
        cost = self._get_mana_cost(card, state, player_id)
        score += cost * 10

        card_text = ''
        if card.card_def and card.card_def.text:
            card_text = card.card_def.text.lower()

        card_name = ''
        if card.card_def and card.card_def.name:
            card_name = card.card_def.name.lower()

        forced_archetype = self._get_forced_archetype(player_id)

        # Minions are generally good
        if CardType.MINION in card.characteristics.types:
            power = card.characteristics.power or 0
            toughness = card.characteristics.toughness or 0
            score += (power + toughness) * 5

            # Charge/Haste is valuable (immediate impact)
            if 'charge' in card.characteristics.keywords or 'haste' in card.characteristics.keywords:
                score += 20

            # Taunt is defensive (good for control)
            if 'taunt' in card.characteristics.keywords:
                score += 10

            # ── Synergy scoring (hard+) ──
            if settings['use_synergy_scoring']:
                friendly_count = len(self._get_friendly_minions(state, player_id))

                # Battlecry buff cards need a board
                if 'give a friendly minion' in card_text or 'give a friendly' in card_text:
                    if friendly_count == 0:
                        score -= 20  # No targets for buff
                    else:
                        score += friendly_count * 5

                # Lord effects scale with board
                if 'your other minions' in card_text or 'your other' in card_text:
                    score += friendly_count * 8

                # Knife Juggler synergy
                if self._board_has_card(state, player_id, 'Knife Juggler'):
                    score += 10

            if forced_archetype == 'aggro':
                if cost <= 3:
                    score += (4 - cost) * 4
                score += (power or 0) * 2
                if 'taunt' in card.characteristics.keywords:
                    score -= 4
            elif forced_archetype == 'control':
                if 'taunt' in card.characteristics.keywords:
                    score += 18 + (toughness or 0) * 2
                if cost <= 2:
                    score += 4
            elif forced_archetype == 'midrange':
                if 3 <= cost <= 5:
                    score += 10
                if power and toughness and power + toughness >= cost * 2:
                    score += 5

        # Spells are situational
        if CardType.SPELL in card.characteristics.types:
            enemy_minions = self._count_enemy_minions(state, player_id)
            if enemy_minions > 2:
                score += 15

            # ── Synergy scoring (hard+) ──
            if settings['use_synergy_scoring']:
                # AOE efficiency
                if 'all enemy' in card_text or 'all minions' in card_text:
                    if enemy_minions >= 2:
                        score += enemy_minions * 10
                    else:
                        score -= 15  # Waste of AOE on <2 targets

                # The Coin: only play if enables an on-curve play
                if card_name == 'the coin' or cost == 0 and 'gain 1 mana' in card_text:
                    player = state.players.get(player_id)
                    if player:
                        boosted_mana = player.mana_crystals_available + 1
                        hand_zone = state.zones.get(f'hand_{player_id}')
                        has_on_curve = False
                        if hand_zone:
                            for cid in hand_zone.objects:
                                c = state.objects.get(cid)
                                if c and c != card and self._get_mana_cost(c, state, player_id) == boosted_mana:
                                    has_on_curve = True
                                    break
                        if not has_on_curve:
                            score -= 30  # Don't waste The Coin

            if forced_archetype == 'aggro':
                if (
                    'deal' in card_text and 'damage' in card_text
                    and self._damage_spell_has_reliable_enemy_hero_damage(card_text, state, player_id)
                ):
                    score += 25
                if 'draw' in card_text and 'deal' not in card_text:
                    score -= 8
                if cost <= 2:
                    score += 4
            elif forced_archetype == 'control':
                if 'draw' in card_text:
                    score += 14
                if 'armor' in card_text or 'restore' in card_text or 'heal' in card_text:
                    score += 18
                if (
                    'destroy' in card_text
                    or 'all enemy' in card_text
                    or 'all minions' in card_text
                    or re.search(r'deal\s+\d+\s+damage\s+to\s+(?:an?\s+)?(?:enemy\s+)?minion', card_text)
                ):
                    score += 18
            elif forced_archetype == 'midrange':
                if 3 <= cost <= 5:
                    score += 6

        # Weapons provide repeated value (attack over multiple turns)
        if CardType.WEAPON in card.characteristics.types:
            weapon_attack = card.characteristics.power or 0
            weapon_durability = card.characteristics.toughness or 0
            score += weapon_attack * weapon_durability * 5
            # Don't play weapon if we already have one equipped
            player = state.players.get(player_id)
            if player and player.weapon_durability > 0:
                if settings['use_synergy_scoring']:
                    # Penalize by lost durability value
                    lost_value = player.weapon_attack * player.weapon_durability
                    score -= lost_value * 5
                else:
                    score -= 30  # Basic deprioritize

        # Board evaluation bonus (medium+)
        if settings['use_board_eval']:
            board_score = self._evaluate_board_state(player_id, state)
            # Losing board → prefer tempo plays (minions); winning → prefer value
            if board_score < -0.3:
                if CardType.MINION in card.characteristics.types:
                    score += 10  # Need board presence
                if 'taunt' in card.characteristics.keywords:
                    score += 15  # Need defense

        # ── Survival mode scoring (hard+) ──
        if settings.get('use_lethal_prevention') and self._is_in_survival_mode(player_id, state):
            if CardType.MINION in card.characteristics.types:
                if 'taunt' in card.characteristics.keywords:
                    toughness = card.characteristics.toughness or 0
                    score += 40 + toughness * 5
            if 'armor' in card_text:
                score += 30
            if 'restore' in card_text or 'heal' in card_text:
                score += 30
            if CardType.SPELL in card.characteristics.types:
                if 'deal' in card_text and 'damage' in card_text:
                    score += 20  # Removal
                elif 'destroy' in card_text:
                    score += 20  # Removal
                elif 'draw' in card_text and 'deal' not in card_text:
                    score -= 15  # Slow value play when facing lethal

        # ── Lethal-first scoring (ultra) ──
        if settings.get('use_lethal_first_plays'):
            lethal_info = self._calculate_lethal(player_id, state)
            if lethal_info['is_lethal']:
                # We already have lethal — prioritize finishing moves
                if CardType.SPELL in card.characteristics.types:
                    if (
                        'deal' in card_text and 'damage' in card_text
                        and self._damage_spell_has_reliable_enemy_hero_damage(card_text, state, player_id)
                    ):
                        score += 100  # Burn spells
                if CardType.MINION in card.characteristics.types:
                    if 'charge' in card.characteristics.keywords or 'haste' in card.characteristics.keywords:
                        score += 80  # Charge minions for immediate damage
            else:
                # Check if playing this charge minion would enable lethal
                if CardType.MINION in card.characteristics.types:
                    if 'charge' in card.characteristics.keywords or 'haste' in card.characteristics.keywords:
                        power = card.characteristics.power or 0
                        opp_id = self._get_opponent_id(state, player_id)
                        opp = state.players.get(opp_id) if opp_id else None
                        if opp:
                            opp_hp = opp.life + opp.armor
                            if lethal_info['total_damage'] + power >= opp_hp:
                                score += 90

        return score

    def _get_mana_cost(self, card: 'GameObject', state: 'GameState' = None, player_id: str = None) -> int:
        """The card's cost for player_id now (``effective_cost``); printed without a state and a player."""
        if state is None or player_id is None:
            return printed_cost(card)
        return effective_cost(card, player_id, state)

    def _play_choices(self, card: 'GameObject', state: 'GameState', player_id: str) -> tuple[list[str], Optional[int]]:
        """The targets and option this bot names when it plays ``card``."""
        choice = self._choose_option(card, state, player_id)
        targets = [t for group in self._choose_spell_targets(card, state, player_id, choice) for t in group]
        return targets, choice

    def _refused(self, game, card: 'GameObject', state: 'GameState', player_id: str, extra_mana: int = 0) -> bool:
        """Whether the rule refuses ``card`` with this bot's choices, ``extra_mana`` more mana given (The Coin)."""
        player = state.players[player_id]
        player.mana_crystals_available += extra_mana
        try:
            targets, choice = self._play_choices(card, state, player_id)
            return play_refusal(game, player_id, card.id, targets, choice) is not None
        finally:
            player.mana_crystals_available -= extra_mana

    async def _execute_card_play(self, card_action: dict, state: 'GameState', game) -> list['Event']:
        """Play the chosen card at the target and option this bot chooses; [] when the rule refuses it."""
        card = card_action['card']
        targets, choice = self._play_choices(card, state, card.owner)
        return play_card(game, card.owner, card_action['card_id'], targets, choice).events

    # ─── Board Evaluation ────────────────────────────────────────

    def _calculate_minion_value(self, minion: 'GameObject', state: 'GameState') -> float:
        """
        Calculate the board value of a minion, accounting for keywords.

        Used by board evaluation and trade decisions.
        """
        from src.engine.queries import get_power, get_toughness, has_ability

        power = get_power(minion, state)
        health = get_toughness(minion, state) - minion.state.damage
        value = float(power + health)

        # Keyword bonuses
        if has_ability(minion, 'taunt', state):
            value += 2
        if has_ability(minion, 'divine_shield', state) or minion.state.divine_shield:
            value += 2
        if has_ability(minion, 'charge', state) or has_ability(minion, 'haste', state):
            value += 1.5
        if has_ability(minion, 'windfury', state):
            value += power  # Double damage potential
        if minion.state.stealth or has_ability(minion, 'stealth', state):
            value += 1
        # Deathrattle
        keywords = minion.characteristics.keywords or set()
        if 'deathrattle' in keywords:
            value += 1
        elif minion.card_def and minion.card_def.text and 'deathrattle' in minion.card_def.text.lower():
            value += 1

        return value

    def _evaluate_board_state(self, player_id: str, state: 'GameState') -> float:
        """
        Evaluate the board from player_id's perspective.

        Weighted scoring:
        - Life (30%): effective HP comparison with urgency penalties
        - Board (40%): minion values via _calculate_minion_value
        - Cards (15%): hand size difference
        - Mana (10%): mana crystal difference, weighted less late game
        - Weapon (5%): weapon attack * durability

        Returns: -1.0 (losing) to 1.0 (winning)
        """
        from src.engine.types import CardType

        opponent_id = self._get_opponent_id(state, player_id)
        if not opponent_id:
            return 0.0

        player = state.players.get(player_id)
        opponent = state.players.get(opponent_id)
        if not player or not opponent:
            return 0.0

        # ── Life (30%) ──
        my_hp = player.life + player.armor
        opp_hp = opponent.life + opponent.armor
        total_hp = my_hp + opp_hp
        life_score = (my_hp - opp_hp) / total_hp if total_hp > 0 else 0.0
        if my_hp <= 5:
            life_score -= 0.3
        if opp_hp <= 5:
            life_score += 0.3
        life_score = max(-1.0, min(1.0, life_score))

        # ── Board (40%) ──
        my_board_value = 0.0
        opp_board_value = 0.0
        battlefield = state.zones.get('battlefield')
        if battlefield:
            for obj_id in battlefield.objects:
                obj = state.objects.get(obj_id)
                if not obj or CardType.MINION not in obj.characteristics.types:
                    continue
                mv = self._calculate_minion_value(obj, state)
                if obj.controller == player_id:
                    my_board_value += mv
                elif obj.controller == opponent_id:
                    opp_board_value += mv
        total_board = my_board_value + opp_board_value
        board_score = (my_board_value - opp_board_value) / max(total_board + 1, 1)

        # ── Cards (15%) ──
        my_hand = state.zones.get(f'hand_{player_id}')
        opp_hand = state.zones.get(f'hand_{opponent_id}')
        my_hand_size = len(my_hand.objects) if my_hand else 0
        opp_hand_size = len(opp_hand.objects) if opp_hand else 0
        card_score = (my_hand_size - opp_hand_size) * 0.15
        if my_hand_size == 0 and opp_hand_size > 0:
            card_score -= 0.3
        elif opp_hand_size == 0 and my_hand_size > 0:
            card_score += 0.3
        card_score = max(-1.0, min(1.0, card_score))

        # ── Mana (10%) ──
        my_mana = player.mana_crystals
        opp_mana = opponent.mana_crystals
        total_mana = my_mana + opp_mana
        late_game_factor = 0.5 if total_mana >= 16 else 1.0
        mana_score = ((my_mana - opp_mana) / (total_mana + 1)) * late_game_factor if total_mana > 0 else 0.0

        # ── Weapon (5%) ──
        my_weapon = player.weapon_attack * player.weapon_durability if player.weapon_durability > 0 else 0
        opp_weapon = opponent.weapon_attack * opponent.weapon_durability if opponent.weapon_durability > 0 else 0
        weapon_max = max(my_weapon, opp_weapon, 1)
        weapon_score = (my_weapon - opp_weapon) / (weapon_max * 2)

        # ── Combined ──
        total = (
            life_score * 0.30 +
            board_score * 0.40 +
            card_score * 0.15 +
            mana_score * 0.10 +
            weapon_score * 0.05
        )
        return max(-1.0, min(1.0, total))

    # ─── Threat Scoring ──────────────────────────────────────────

    def _score_threat(self, minion: 'GameObject', state: 'GameState') -> float:
        """
        Score how threatening an enemy minion is. Higher = remove first.

        Base: power*2 + health (attack matters more for threats).
        Keyword multipliers and text-based bonuses applied on top.
        """
        from src.engine.queries import get_power, get_toughness, has_ability

        power = get_power(minion, state)
        health = get_toughness(minion, state) - minion.state.damage
        score = float(power * 2 + health)

        if has_ability(minion, 'charge', state) or has_ability(minion, 'haste', state):
            score *= 1.5
        if has_ability(minion, 'taunt', state):
            score *= 1.3
        if has_ability(minion, 'windfury', state):
            score *= 1.8
        if has_ability(minion, 'divine_shield', state) or minion.state.divine_shield:
            score *= 1.2

        # Text-based bonuses
        text = ''
        if minion.card_def and minion.card_def.text:
            text = minion.card_def.text.lower()
        if 'draw' in text:
            score += 3
        if 'summon' in text:
            score += 2
        if 'your other minions' in text or 'your other' in text:
            score += 3  # Lord effect

        return score

    # ─── Lethal Calculator ───────────────────────────────────────

    def _calculate_lethal(self, player_id: str, state: 'GameState') -> dict:
        """
        Calculate if the AI has lethal across all damage sources.

        Accounts for:
        1. Attack damage from available attackers
        2. Taunt wall (must kill taunts first, subtracts from attack damage)
        3. Burn spell damage from hand
        4. Hero power damage if mana remains

        Returns:
            dict with is_lethal, total_damage, attack_damage, burn_damage
        """
        from src.engine.types import CardType
        from src.engine.queries import get_power, get_toughness, has_ability

        result = {'is_lethal': False, 'total_damage': 0, 'attack_damage': 0, 'burn_damage': 0}

        opponent_id = self._get_opponent_id(state, player_id)
        if not opponent_id:
            return result

        opponent = state.players.get(opponent_id)
        player = state.players.get(player_id)
        if not opponent or not player:
            return result

        effective_hp = opponent.life + opponent.armor

        # 1. Sum attack damage from available attackers
        attack_damage = 0
        attackers = self._get_available_attackers(state, player_id)
        for att_id in attackers:
            att = state.objects.get(att_id)
            if not att:
                continue
            if CardType.HERO in att.characteristics.types:
                if player.weapon_attack > 0 and player.weapon_durability > 0:
                    attack_damage += player.weapon_attack
            else:
                power = get_power(att, state)
                if has_ability(att, 'windfury', state):
                    remaining_attacks = 2 - att.state.attacks_this_turn
                    attack_damage += power * max(remaining_attacks, 0)
                else:
                    attack_damage += power

        # 2. Subtract taunt wall
        taunt_wall = 0
        taunt_minions = self._get_enemy_taunt_minions(state, player_id)
        for t_id in taunt_minions:
            t = state.objects.get(t_id)
            if t:
                t_health = get_toughness(t, state) - t.state.damage
                if has_ability(t, 'divine_shield', state) or t.state.divine_shield:
                    t_health += t_health  # Need an extra full hit
                taunt_wall += t_health

        attack_through = max(0, attack_damage - taunt_wall)

        # 3. Burn spell damage from hand
        burn_damage = 0
        available_mana = player.mana_crystals_available
        burn_mana_spent = 0

        hand_zone = state.zones.get(f'hand_{player_id}')
        if hand_zone:
            burn_spells = []
            for card_id in hand_zone.objects:
                card = state.objects.get(card_id)
                if not card or CardType.SPELL not in card.characteristics.types:
                    continue
                card_def = card.card_def
                if not card_def:
                    continue
                text = (card_def.text or '').lower()
                dmg_match = re.search(r'deal\s+(\d+)\s+damage', text)
                if dmg_match:
                    dmg = int(dmg_match.group(1))
                    spell_cost = self._get_mana_cost(card, state, player_id)
                    if self._damage_spell_has_reliable_enemy_hero_damage(text, state, player_id):
                        burn_spells.append((card_id, dmg, spell_cost))

            # Sort by damage efficiency
            burn_spells.sort(key=lambda x: x[1] / max(x[2], 1), reverse=True)
            for _, dmg, spell_cost in burn_spells:
                if burn_mana_spent + spell_cost <= available_mana:
                    burn_damage += dmg
                    burn_mana_spent += spell_cost

        # 4. Hero power damage
        hero_power_damage = 0
        if not player.hero_power_used and player.hero_power_id:
            hp_obj = state.objects.get(player.hero_power_id)
            if hp_obj:
                hp_cost = self._get_mana_cost(hp_obj, state, player_id)
                if available_mana - burn_mana_spent >= hp_cost:
                    hp_text = (hp_obj.card_def.text or '').lower() if hp_obj.card_def else ''
                    hp_dmg = re.search(r'deal\s+(\d+)\s+damage', hp_text)
                    if hp_dmg:
                        hero_power_damage = int(hp_dmg.group(1))

        total_damage = attack_through + burn_damage + hero_power_damage
        result['is_lethal'] = total_damage >= effective_hp
        result['total_damage'] = total_damage
        result['attack_damage'] = attack_through
        result['burn_damage'] = burn_damage + hero_power_damage
        return result

    # ─── Opponent Lethal Estimation ───────────────────────────────

    def _get_friendly_taunt_minions(self, state: 'GameState', player_id: str) -> list[str]:
        """Get all friendly minions with Taunt on the battlefield."""
        from src.engine.types import CardType
        from src.engine.queries import has_ability

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return []

        result = []
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller != player_id:
                continue
            if CardType.MINION in obj.characteristics.types:
                if has_ability(obj, 'taunt', state) and not obj.state.stealth:
                    result.append(obj_id)
        return result

    def _estimate_opponent_lethal(self, player_id: str, state: 'GameState') -> dict:
        """
        Estimate if the opponent threatens lethal from their perspective.

        Uses only public information (board state, hero power text).
        Ultra adds a conservative hand burn estimate.

        Returns:
            dict with is_lethal, total_damage, board_damage, burn_estimate, hero_power_damage
        """
        from src.engine.queries import get_power, get_toughness, has_ability

        result = {
            'is_lethal': False,
            'total_damage': 0,
            'board_damage': 0,
            'burn_estimate': 0,
            'hero_power_damage': 0,
        }

        opponent_id = self._get_opponent_id(state, player_id)
        if not opponent_id:
            return result

        opponent = state.players.get(opponent_id)
        player = state.players.get(player_id)
        if not opponent or not player:
            return result

        my_effective_hp = player.life + player.armor

        # 1. Sum opponent minion attack power on board
        board_damage = 0
        opp_minions = self._get_enemy_minions(state, player_id)
        for m_id in opp_minions:
            m = state.objects.get(m_id)
            if not m:
                continue
            power = get_power(m, state)
            if has_ability(m, 'windfury', state):
                power *= 2
            # Skip minions that can't attack (Ancient Watcher, etc.)
            if has_ability(m, 'cant_attack', state):
                continue
            board_damage += power

        # 2. Subtract our taunt wall
        taunt_wall = 0
        friendly_taunts = self._get_friendly_taunt_minions(state, player_id)
        for t_id in friendly_taunts:
            t = state.objects.get(t_id)
            if t:
                t_health = get_toughness(t, state) - t.state.damage
                if has_ability(t, 'divine_shield', state) or t.state.divine_shield:
                    t_health += t_health  # Need extra hit to pop shield
                taunt_wall += t_health

        board_through = max(0, board_damage - taunt_wall)

        # 3. Opponent hero power damage
        hero_power_damage = 0
        if not opponent.hero_power_used and opponent.hero_power_id:
            hp_obj = state.objects.get(opponent.hero_power_id)
            if hp_obj and hp_obj.card_def:
                hp_cost = self._get_mana_cost(hp_obj, state, opponent_id)
                if opponent.mana_crystals_available >= hp_cost:
                    hp_text = (hp_obj.card_def.text or '').lower()
                    hp_dmg = re.search(r'deal\s+(\d+)\s+damage', hp_text)
                    if hp_dmg:
                        hero_power_damage = int(hp_dmg.group(1))

        # 4. Opponent weapon damage
        weapon_damage = 0
        if opponent.weapon_attack > 0 and opponent.weapon_durability > 0:
            weapon_damage = opponent.weapon_attack

        # 5. Ultra only: conservative burn estimate from hand
        burn_estimate = 0
        if self._is_ultra(player_id):
            opp_hand = state.zones.get(f'hand_{opponent_id}')
            if opp_hand:
                burn_estimate = len(opp_hand.objects) * 1.0

        total_damage = board_through + hero_power_damage + weapon_damage + burn_estimate
        result['is_lethal'] = total_damage >= my_effective_hp
        result['total_damage'] = total_damage
        result['board_damage'] = board_through
        result['burn_estimate'] = burn_estimate
        result['hero_power_damage'] = hero_power_damage
        return result

    def _is_in_survival_mode(self, player_id: str, state: 'GameState') -> bool:
        """
        Check if the AI should enter survival mode (defensive priority).

        Hard+: True when opponent threatens lethal.
        Ultra: also True when opponent damage >= 75% of our effective HP.

        Cached per turn to avoid recomputation.
        """
        settings = self._get_hs_settings(player_id)
        if not settings.get('use_lethal_prevention'):
            return False

        player = state.players.get(player_id)
        if not player:
            return False

        # Check cache (keyed by player_id and turn number)
        turn_number = getattr(state, 'turn_number', 0)
        cached = self._survival_cache.get(player_id)
        if cached and cached[0] == turn_number:
            return cached[1]

        lethal_info = self._estimate_opponent_lethal(player_id, state)
        in_survival = lethal_info['is_lethal']

        # Ultra: also trigger when damage >= 75% of effective HP
        if not in_survival and self._is_ultra(player_id):
            my_effective_hp = player.life + player.armor
            if my_effective_hp > 0 and lethal_info['total_damage'] >= my_effective_hp * 0.75:
                in_survival = True

        self._survival_cache[player_id] = (turn_number, in_survival)
        return in_survival

    # ─── Spell Targeting ─────────────────────────────────────────

    def _choose_option(self, card: 'GameObject', state: 'GameState', player_id: str) -> Optional[int]:
        """The Choose One option this bot takes for ``card``; None for a card without options.

        The rules each Choose One card used to apply for every player.
        """
        from src.engine.hearthstone_targets import spec_of
        from src.engine.queries import get_toughness
        spec = spec_of(card)
        if not spec or not spec.options:
            return None
        player = state.players.get(player_id)
        name = card.name
        if name in ('Druid of the Claw', 'Ancient of War'):
            return 1                                    # the Taunt form
        if name == 'Nourish':
            return 0 if player and player.mana_crystals < 8 else 1
        if name == 'Ancient of Lore':
            return 1 if player and player.life < 15 else 0
        if name == 'Cenarius':
            return 0 if len(self._get_friendly_minions(state, player_id)) >= 3 else 1
        if name == 'Wrath':
            low = [m for m in legal_targets(state, player_id, card, 0)
                   if state.objects[m].controller != player_id
                   and get_toughness(state.objects[m], state) - state.objects[m].state.damage <= 3]
            return 0 if low else 1
        if name == 'Keeper of the Grove':
            silenceable = [m for m in legal_targets(state, player_id, card, 1)
                           if state.objects[m].controller != player_id and state.objects[m].interceptor_ids]
            return 1 if silenceable else 0
        if name == 'Mark of Nature':
            target = self._best_friendly_minion(state, player_id, legal_targets(state, player_id, card, 0))
            if target and get_toughness(state.objects[target], state) <= 3:
                return 1                                # +4 Health and Taunt on a small minion
            return 0
        return 0

    def _choose_spell_targets(
        self, card: 'GameObject', state: 'GameState', player_id: str, choice: Optional[int] = None,
    ) -> list[list[str]]:
        """The target this bot names for a card or Hero Power (option ``choice``): ``[[id]]``, or ``[]`` when none is legal.

        It picks from the card's legal targets only; a pick outside them falls
        back to the first legal target.
        """
        legal = legal_targets(state, player_id, card, choice)
        if not legal:
            return []
        pick = self._pick_target(card, state, player_id, legal, choice)
        return [[pick if pick in legal else legal[0]]]

    def _effect_text(self, card: 'GameObject', choice: Optional[int]) -> str:
        """The words the target is for: the option's label, or the card's text."""
        from src.engine.hearthstone_targets import spec_of
        spec = spec_of(card)
        if choice is not None and spec and spec.options:
            return spec.options[choice].label.lower()
        return ((card.card_def.text if card.card_def else '') or '').lower()

    def _pick_target(self, card, state, player_id: str, legal: list[str], choice: Optional[int]) -> Optional[str]:
        text = self._effect_text(card, choice)
        if card.name == 'Fireblast':
            return self._fireblast_target(state, player_id, legal)
        if 'deal' in text and ('give' in text or '+' in text):
            return self._damage_and_buff_target(text, state, player_id, legal)
        if 'deal' not in text and ('restore' in text or 'heal' in text):
            return self._heal_target(state, player_id, legal)
        if 'deal' not in text and any(word in text for word in ('give', '+', 'double')):
            return self._best_friendly_minion(state, player_id, legal)
        if text.startswith('silence'):
            return self._silence_target(state, player_id, legal)
        settings = self._get_hs_settings(player_id)
        if settings['use_smart_targeting']:
            picked = self._smart_spell_targeting(card, state, player_id, legal, text)
        else:
            picked = self._basic_spell_targeting(card, state, player_id, legal)
        return picked or self._highest_threat_enemy(state, player_id, legal)

    def _legal_minions(self, state, player_id: str, legal: list[str], *, friendly: bool) -> list[str]:
        out = []
        for oid in legal:
            obj = state.objects.get(oid)
            if obj and CardType.MINION in obj.characteristics.types and (obj.controller == player_id) == friendly:
                out.append(oid)
        return out

    def _legal_hero(self, state, player_id: str, legal: list[str], *, friendly: bool) -> Optional[str]:
        for pid, player in state.players.items():
            if (pid == player_id) == friendly and player.hero_id in legal:
                return player.hero_id
        return None

    def _highest_threat_enemy(self, state, player_id: str, legal: list[str]) -> Optional[str]:
        enemies = self._legal_minions(state, player_id, legal, friendly=False)
        if enemies:
            return max(enemies, key=lambda m: self._score_threat(state.objects[m], state))
        return self._legal_hero(state, player_id, legal, friendly=False)

    def _silence_target(self, state, player_id: str, legal: list[str]) -> Optional[str]:
        """The most threatening enemy minion with an ability to lose, else the most threatening enemy."""
        enemies = self._legal_minions(state, player_id, legal, friendly=False)
        with_abilities = [m for m in enemies if state.objects[m].interceptor_ids]
        pool = with_abilities or enemies
        if not pool:
            return None
        return max(pool, key=lambda m: self._score_threat(state.objects[m], state))

    def _best_friendly_minion(self, state, player_id: str, legal: list[str]) -> Optional[str]:
        friendly = self._legal_minions(state, player_id, legal, friendly=True)
        if not friendly:
            return None
        return max(friendly, key=lambda m: self._calculate_minion_value(state.objects[m], state))

    def _heal_target(self, state, player_id: str, legal: list[str]) -> Optional[str]:
        """Its own hero when it is missing Health, else its most damaged friendly character."""
        player = state.players.get(player_id)
        own_hero = self._legal_hero(state, player_id, legal, friendly=True)
        if own_hero and player and player.life < (getattr(player, 'max_life', 30) or 30):
            return own_hero
        friendly = self._legal_minions(state, player_id, legal, friendly=True)
        damaged = [m for m in friendly if state.objects[m].state.damage > 0]
        if damaged:
            return max(damaged, key=lambda m: (state.objects[m].state.damage,
                                               self._calculate_minion_value(state.objects[m], state)))
        return own_hero or (friendly[0] if friendly else None)

    def _damage_and_buff_target(self, text: str, state, player_id: str, legal: list[str]) -> Optional[str]:
        """Deal damage and give Attack (Cruel Taskmaster): kill an enemy it can, else buff a friendly that survives."""
        from src.engine.queries import get_toughness
        match = re.search(r'deal\s+(\d+)\s+damage', text)
        amount = int(match.group(1)) if match else 1
        health = lambda m: get_toughness(state.objects[m], state) - state.objects[m].state.damage  # noqa: E731
        killable = [m for m in self._legal_minions(state, player_id, legal, friendly=False) if health(m) <= amount]
        if killable:
            return max(killable, key=lambda m: self._score_threat(state.objects[m], state))
        survivors = [m for m in self._legal_minions(state, player_id, legal, friendly=True) if health(m) > amount]
        if survivors:
            return max(survivors, key=lambda m: self._calculate_minion_value(state.objects[m], state))
        return None

    def _fireblast_target(self, state, player_id: str, legal: list[str]) -> Optional[str]:
        """A killable enemy minion (the highest Attack), else the enemy hero; the hero when it dies to it."""
        from src.engine.queries import get_power, get_toughness
        enemy_hero = self._legal_hero(state, player_id, legal, friendly=False)
        opponent = next((p for pid, p in state.players.items() if pid != player_id), None)
        if opponent and opponent.life + opponent.armor <= 1 and enemy_hero:
            return enemy_hero
        killable = [m for m in self._legal_minions(state, player_id, legal, friendly=False)
                    if get_toughness(state.objects[m], state) - state.objects[m].state.damage <= 1]
        if killable:
            return max(killable, key=lambda m: get_power(state.objects[m], state))
        return enemy_hero

    def _basic_spell_targeting(self, card: 'GameObject', state: 'GameState', player_id: str, legal: list[str]) -> Optional[str]:
        """Original name-matching spell targeting for easy/medium, among ``legal``."""
        from src.engine.queries import get_power, get_toughness

        enemy_minions = self._legal_minions(state, player_id, legal, friendly=False)
        enemy_hero_id = self._legal_hero(state, player_id, legal, friendly=False)

        # For damage spells, prefer enemy hero; for transform/control, prefer minions
        spell_name = card.name.lower()
        if 'backstab' in spell_name:
            # Backstab only works on undamaged minions
            undamaged = [m for m in enemy_minions if state.objects[m].state.damage == 0]
            if undamaged:
                return max(undamaged, key=lambda m: get_toughness(state.objects[m], state))
            return None
        if 'polymorph' in spell_name or 'mind control' in spell_name:
            # These only target minions, not heroes — pick highest-threat (power)
            if enemy_minions:
                return max(enemy_minions, key=lambda m: get_power(state.objects[m], state))
            return None
        if enemy_hero_id:
            return enemy_hero_id
        return enemy_minions[0] if enemy_minions else None

    def _smart_spell_targeting(
        self, card: 'GameObject', state: 'GameState', player_id: str, legal: list[str], text: str,
    ) -> Optional[str]:
        """Category-based spell targeting for hard/ultra, among ``legal``."""
        from src.engine.queries import get_toughness, has_ability

        enemy_minions = self._legal_minions(state, player_id, legal, friendly=False)
        enemy_hero_id = self._legal_hero(state, player_id, legal, friendly=False)

        # Category: Transform / Take Control → always highest threat minion
        if 'transform' in text or 'take control' in text or 'destroy' in text:
            if enemy_minions:
                return max(enemy_minions, key=lambda m: self._score_threat(state.objects[m], state))
            return None

        # Category: Undamaged condition → filter valid, pick highest health
        if 'undamaged' in text:
            undamaged = [m for m in enemy_minions if state.objects[m].state.damage == 0]
            if undamaged:
                return max(undamaged, key=lambda m: get_toughness(state.objects[m], state))
            return None

        # Category: Burn / damage spell with target
        dmg_match = re.search(r'deal\s+(\d+)\s+damage', text)
        if dmg_match:
            spell_damage = int(dmg_match.group(1))
            can_hit_face = self._damage_spell_can_hit_enemy_hero(text) and enemy_hero_id is not None

            # Check lethal: if burn to face wins the game, go face
            settings = self._get_hs_settings(player_id)
            if settings['use_lethal_calc'] and can_hit_face:
                lethal_info = self._calculate_lethal(player_id, state)
                if lethal_info['is_lethal']:
                    return enemy_hero_id

            if not enemy_minions:
                return enemy_hero_id if can_hit_face else None

            # Prefer killable threats to avoid wasting burn on unkillable targets.
            killable = []
            for minion_id in enemy_minions:
                minion = state.objects[minion_id]
                minion_health = get_toughness(minion, state) - minion.state.damage
                has_shield = has_ability(minion, 'divine_shield', state) or minion.state.divine_shield
                if has_shield:
                    continue  # Single damage spell usually just pops shield
                if minion_health <= spell_damage:
                    threat = self._score_threat(minion, state)
                    # Slight preference for lower overkill while still valuing threat.
                    overkill = spell_damage - minion_health
                    score = (threat * 10.0) - overkill
                    killable.append((minion_id, score))

            if killable:
                killable.sort(key=lambda x: x[1], reverse=True)
                return killable[0][0]

            # No killable minion: Ultra pushes face more aggressively when ahead.
            if can_hit_face:
                board_score = self._evaluate_board_state(player_id, state)
                archetype = self._detect_deck_archetype(player_id, state)
                if self._is_ultra(player_id) and (board_score > 0.20 or archetype == 'aggro'):
                    return enemy_hero_id

            # Otherwise, remove the highest threat even if unkillable.
            return max(enemy_minions, key=lambda m: self._score_threat(state.objects[m], state))

        # Fallback: target enemy hero for damage, minion otherwise
        return enemy_hero_id or (enemy_minions[0] if enemy_minions else None)

    def _damage_spell_can_hit_enemy_hero(self, text: str) -> bool:
        """Return False for removal text that is restricted to minions."""
        lower = text.lower()
        minion_only_patterns = (
            r'\bto\s+(?:an?\s+)?(?:enemy\s+)?minion\b',
            r'\ball\s+(?:enemy\s+)?minions\b',
            r'\bminions\b',
        )
        return not any(re.search(pattern, lower) for pattern in minion_only_patterns)

    def _damage_spell_has_reliable_enemy_hero_damage(
        self,
        text: str,
        state: 'GameState',
        player_id: str,
    ) -> bool:
        """Return True when damage text can deterministically contribute to face lethal."""
        if not self._damage_spell_can_hit_enemy_hero(text):
            return False
        lower = text.lower()
        if 'random enemy' in lower and self._count_enemy_minions(state, player_id) > 0:
            return False
        return True

    # ─── Hero Power ──────────────────────────────────────────────

    def _should_use_hero_power_early(self, state: 'GameState', player_id: str) -> bool:
        """Check if hero power should be used BEFORE card plays (draw effects)."""
        player = state.players.get(player_id)
        if not player or not player.hero_power_id:
            return False

        if player.hero_power_used:
            return False

        hp_obj = state.objects.get(player.hero_power_id)
        if not hp_obj or not hp_obj.card_def:
            return False

        hp_text = (hp_obj.card_def.text or '').lower()
        hp_cost = self._get_mana_cost(hp_obj, state, player_id)
        if player.mana_crystals_available < hp_cost:
            return False

        hp_dmg = re.search(r'deal\s+(\d+)\s+damage', hp_text)
        if hp_dmg:
            opponent_id = self._get_opponent_id(state, player_id)
            opponent = state.players.get(opponent_id) if opponent_id else None
            if opponent and opponent.life + opponent.armor <= int(hp_dmg.group(1)):
                return True

        # In survival mode, early-use armor/heal hero powers too
        if self._is_in_survival_mode(player_id, state):
            if 'armor' in hp_text or 'restore' in hp_text or 'heal' in hp_text:
                return True

        # Only early-use for draw effects (Life Tap)
        if 'draw' not in hp_text:
            return False

        # Smart checks: skip if hand is nearly full or life is dangerously low
        hand = state.zones.get(f'hand_{player_id}')
        if hand and len(hand.objects) >= 8:
            return False
        if player.life <= 6:
            return False

        return True

    def _should_use_hero_power(self, state: 'GameState', player_id: str) -> bool:
        """Check if AI should use hero power this turn."""
        player = state.players.get(player_id)
        if not player:
            return False

        # Already used
        if player.hero_power_used:
            return False

        # Not enough mana — read actual cost from hero power object
        hp_cost = 2
        if player.hero_power_id:
            hp_obj = state.objects.get(player.hero_power_id)
            if hp_obj:
                hp_cost = self._get_mana_cost(hp_obj, state, player_id)
        if player.mana_crystals_available < hp_cost:
            return False

        # Check if hero power creates tokens and board is full
        if player.hero_power_id:
            from src.engine.types import CardType
            hero_power_obj = state.objects.get(player.hero_power_id)
            if hero_power_obj and hero_power_obj.card_def:
                hp_text = (hero_power_obj.card_def.text or '').lower()
                if 'summon' in hp_text:
                    battlefield = state.zones.get('battlefield')
                    if battlefield:
                        minion_count = sum(
                            1 for oid in battlefield.objects
                            if oid in state.objects
                            and state.objects[oid].controller == player_id
                            and CardType.MINION in state.objects[oid].characteristics.types
                        )
                        if minion_count >= 7:
                            return False

        # Smart hero power logic (hard+)
        settings = self._get_hs_settings(player_id)
        if settings['use_smart_hero_power'] and player.hero_power_id:
            hp_obj = state.objects.get(player.hero_power_id)
            if hp_obj and hp_obj.card_def:
                hp_text = (hp_obj.card_def.text or '').lower()

                # Life Tap (draw): skip if hand >= 8 or life <= 6
                if 'draw' in hp_text:
                    hand = state.zones.get(f'hand_{player_id}')
                    if hand and len(hand.objects) >= 8:
                        return False
                    if player.life <= 6:
                        return False

                # Lesser Heal: skip if at full HP and no damaged friendlies
                # (unless in survival mode — always heal then)
                elif 'restore' in hp_text or 'heal' in hp_text:
                    if not self._is_in_survival_mode(player_id, state):
                        if player.life >= player.max_life:
                            friendly_minions = self._get_friendly_minions(state, player_id)
                            has_damaged = any(
                                state.objects[mid].state.damage > 0
                                for mid in friendly_minions
                                if mid in state.objects
                            )
                            if not has_damaged:
                                return False

                # Shapeshift (+1 Attack): use only if hero can attack
                elif '+1 attack' in hp_text or 'shapeshift' in hp_text:
                    # Skip if hero is frozen or already attacked
                    hero = state.objects.get(player.hero_id) if player.hero_id else None
                    if hero and hero.state.frozen:
                        return False

                # Weapon hero powers: do not replace an existing weapon before
                # the attack phase. The AI attacks after hero-power decisions.
                elif 'equip' in hp_text and player.weapon_durability > 0:
                    return False

                # Summon with board >= 6: skip (leave room)
                elif 'summon' in hp_text:
                    from src.engine.types import CardType
                    battlefield = state.zones.get('battlefield')
                    if battlefield:
                        minion_count = sum(
                            1 for oid in battlefield.objects
                            if oid in state.objects
                            and state.objects[oid].controller == player_id
                            and CardType.MINION in state.objects[oid].characteristics.types
                        )
                        if minion_count >= 6:
                            return False

                # Armor Up: always use (no conditions)
                # Fireblast: always use (targeting handled by game system)

        return True

    async def _use_hero_power(self, player_id: str, state: 'GameState', game) -> list['Event']:
        """Activate hero power at the target this bot names; [] when the rule refuses it."""
        player = state.players.get(player_id)
        power = state.objects.get(player.hero_power_id) if player and player.hero_power_id else None
        targets = self._choose_spell_targets(power, state, player_id) if power else []
        return use_hero_power(game, player_id, targets[0][0] if targets else None).events

    # ─── Attack Phase ────────────────────────────────────────────

    async def _execute_attacks(self, player_id: str, state: 'GameState', game) -> list['Event']:
        """
        Execute attack phase.

        For each available attacker:
        1. Check if can attack (not frozen, attacks_this_turn < max)
        2. Choose target (face vs trade)
        3. Execute attack
        4. Check state-based actions (remove dead minions)

        Re-checks for available attackers after each pass to handle
        Windfury (2 attacks per turn) and other multi-attack effects.
        """
        events = []
        max_attack_rounds = 20  # Safety limit (7 minions x 2 windfury + hero = 15 max)

        for _ in range(max_attack_rounds):
            attackers = self._get_available_attackers(state, player_id)
            if not attackers:
                break

            made_attack = False
            for attacker_id in attackers:
                # Verify attacker is still on the battlefield
                attacker = state.objects.get(attacker_id)
                if not attacker or attacker.zone != ZoneType.BATTLEFIELD:
                    continue

                target_id = self._choose_attack_target(attacker_id, state, player_id)

                if target_id:
                    attack_events = await self._execute_attack(attacker_id, target_id, game)
                    events.extend(attack_events)
                    made_attack = True

                    # Check state-based actions after each attack (remove dead minions)
                    if hasattr(game, 'turn_manager') and hasattr(game.turn_manager, '_check_state_based_actions'):
                        await game.turn_manager._check_state_based_actions()
                    # Stop if someone died from combat damage
                    if game.is_game_over():
                        return events

            if not made_attack:
                break

        return events

    def _get_available_attackers(self, state: 'GameState', player_id: str) -> list[str]:
        """Find all minions and heroes that can attack."""
        from src.engine.types import CardType
        from src.engine.queries import get_power, has_ability

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return []

        attackers = []

        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller != player_id:
                continue

            is_minion = CardType.MINION in obj.characteristics.types
            is_hero = CardType.HERO in obj.characteristics.types

            if not is_minion and not is_hero:
                continue

            # 0-attack minions can't attack
            if is_minion and get_power(obj, state) <= 0:
                continue

            # "Can't Attack" minions (Ancient Watcher, Ragnaros)
            if is_minion and has_ability(obj, 'cant_attack', state):
                continue

            # Heroes need a weapon with durability to attack
            if is_hero:
                player = state.players.get(player_id)
                if not player or player.weapon_attack <= 0 or player.weapon_durability <= 0:
                    continue

            # Can't be frozen
            if obj.state.frozen:
                continue

            # Check if already attacked (or has charge/haste)
            has_charge = has_ability(obj, 'charge', state) or has_ability(obj, 'haste', state)

            # Summoning sickness check (only for minions)
            if is_minion and obj.state.summoning_sickness and not has_charge:
                has_rush = has_ability(obj, 'rush', state)
                if not has_rush:
                    continue

            # Check attack count
            max_attacks = 2 if has_ability(obj, 'windfury', state) else 1
            if obj.state.attacks_this_turn >= max_attacks:
                continue

            attackers.append(obj_id)

        return attackers

    def _choose_attack_target(self, attacker_id: str, state: 'GameState', player_id: str) -> Optional[str]:
        """
        Choose what to attack with this minion/hero.

        Enhanced with lethal detection, archetype-based face ratio,
        and threat-aware trade decisions at hard+ difficulty.

        Returns target ID (minion or enemy hero).
        """
        from src.engine.types import CardType
        from src.engine.queries import get_power, has_ability

        attacker = state.objects.get(attacker_id)
        if not attacker:
            return None

        settings = self._get_hs_settings(player_id)

        # Rush minions with summoning sickness can only attack minions
        is_rush_restricted = (
            CardType.MINION in attacker.characteristics.types and
            attacker.state.summoning_sickness and
            has_ability(attacker, 'rush', state) and
            not has_ability(attacker, 'charge', state)
        )

        # Find enemy player
        enemy_pid = self._get_opponent_id(state, player_id)
        if not enemy_pid:
            return None

        enemy_player = state.players.get(enemy_pid)
        if not enemy_player:
            return None

        # Check for Taunt minions (MUST attack them)
        taunt_minions = self._get_enemy_taunt_minions(state, player_id)
        if taunt_minions:
            return self._choose_forced_taunt_target(
                attacker_id,
                taunt_minions,
                state,
                player_id,
            )

        # No taunt requirement - decide between face and trades
        enemy_minions = self._get_enemy_minions(state, player_id)

        # Rush-restricted minions can only hit minions
        if is_rush_restricted:
            if enemy_minions:
                if settings['use_smart_targeting']:
                    # Pick highest threat favorable trade
                    favorable = [
                        (m, self._score_threat(state.objects[m], state))
                        for m in enemy_minions
                        if m in state.objects and self._is_favorable_trade(attacker_id, m, state, player_id)
                    ]
                    if favorable:
                        favorable.sort(key=lambda x: x[1], reverse=True)
                        return favorable[0][0]
                else:
                    for minion_id in enemy_minions:
                        if self._is_favorable_trade(attacker_id, minion_id, state, player_id):
                            return minion_id
                return enemy_minions[0]
            return None  # No valid targets for Rush minion

        # Lethal check (hard+): if we can kill, go face
        if settings['use_lethal_calc']:
            lethal_info = self._calculate_lethal(player_id, state)
            if lethal_info['is_lethal']:
                return enemy_player.hero_id

        # Single-attacker lethal check (all difficulties)
        attacker_power = get_power(attacker, state)
        if CardType.HERO in attacker.characteristics.types:
            player = state.players.get(player_id)
            if player:
                attacker_power = player.weapon_attack
        effective_hp = enemy_player.life + enemy_player.armor
        if effective_hp <= attacker_power:
            return enemy_player.hero_id  # Kill shot!

        # Survival mode: prefer trades to reduce incoming damage
        if settings.get('use_lethal_prevention') and self._is_in_survival_mode(player_id, state):
            enemy_minions_for_trade = self._get_enemy_minions(state, player_id)
            if enemy_minions_for_trade:
                # Prefer favorable trades, sorted by threat (highest first)
                favorable = [
                    (m, self._score_threat(state.objects[m], state))
                    for m in enemy_minions_for_trade
                    if m in state.objects and self._is_favorable_trade(attacker_id, m, state, player_id)
                ]
                if favorable:
                    favorable.sort(key=lambda x: x[1], reverse=True)
                    return favorable[0][0]
                # No favorable trade — still trade into highest-threat minion
                # rather than going face when facing lethal
                threats = [
                    (m, self._score_threat(state.objects[m], state))
                    for m in enemy_minions_for_trade
                    if m in state.objects
                ]
                if threats:
                    threats.sort(key=lambda x: x[1], reverse=True)
                    return threats[0][0]

        # Determine face-vs-trade ratio based on archetype
        forced_archetype = self._get_forced_archetype(player_id)
        if forced_archetype:
            archetype = forced_archetype
        elif settings['use_archetype_detect']:
            archetype = self._detect_deck_archetype(player_id, state)
        else:
            archetype = self.ai_engine.strategy.name if hasattr(self.ai_engine.strategy, 'name') else 'midrange'
            archetype = archetype.lower()

        face_ratio = {'aggro': 0.8, 'control': 0.2, 'midrange': 0.5}.get(archetype, 0.5)

        # Easy AI is more face-oriented
        if self._get_difficulty(player_id) == 'easy':
            face_ratio = 0.8

        # Tournament aggro pilots should behave like pressure pilots, not
        # default midrange bots with a slightly higher face-roll chance.
        if forced_archetype == 'aggro' and enemy_player.hero_id:
            board_score = self._evaluate_board_state(player_id, state)
            high_threat_trade = any(
                m in state.objects
                and self._is_favorable_trade(attacker_id, m, state, player_id)
                and self._score_threat(state.objects[m], state) >= 12
                for m in enemy_minions
            )
            if (
                effective_hp <= 15
                or attacker_power >= 3
                or (board_score >= -0.15 and not high_threat_trade)
            ):
                return enemy_player.hero_id

        # Apply mistake: occasionally just go face regardless
        if random.random() < settings['mistake_chance'] and enemy_player.hero_id:
            return enemy_player.hero_id

        # Look for favorable trades, sorted by threat
        if settings['use_smart_targeting'] and enemy_minions:
            favorable = [
                (m, self._score_threat(state.objects[m], state))
                for m in enemy_minions
                if m in state.objects and self._is_favorable_trade(attacker_id, m, state, player_id)
            ]
            if favorable:
                favorable.sort(key=lambda x: x[1], reverse=True)
                # Ultra: deterministic face-vs-trade using board state and archetype,
                # no random coin-flips once favorable trades exist.
                if self._is_ultra(player_id):
                    board_score = self._evaluate_board_state(player_id, state)
                    enemy_effective_hp = enemy_player.life + enemy_player.armor
                    best_trade_id = favorable[0][0]
                    best_trade_threat = favorable[0][1]

                    if archetype == 'control':
                        return best_trade_id

                    # When behind/even, stabilize with trades.
                    if board_score <= 0.15:
                        return best_trade_id

                    # Respect very high-threat enemy minions.
                    if best_trade_threat >= 10 and board_score < 0.45:
                        return best_trade_id

                    # If face clock is slow, trade first.
                    if enemy_effective_hp > attacker_power * 2:
                        return best_trade_id

                    # Otherwise push face pressure.
                    return enemy_player.hero_id

                # Trade or face based on archetype ratio
                if random.random() >= face_ratio:
                    return favorable[0][0]
        else:
            # Basic trade evaluation
            for minion_id in enemy_minions:
                if self._is_favorable_trade(attacker_id, minion_id, state, player_id):
                    # Aggro: mostly go face
                    if random.random() >= face_ratio:
                        return minion_id

        # No good trades or chose to go face
        return enemy_player.hero_id

    def _choose_forced_taunt_target(
        self,
        attacker_id: str,
        taunt_minions: list[str],
        state: 'GameState',
        player_id: str,
    ) -> Optional[str]:
        """Choose the best mandatory taunt target instead of using board order."""
        from src.engine.types import CardType
        from src.engine.queries import get_power, get_toughness, has_ability

        favorable_taunts = [
            (t_id, self._score_threat(state.objects[t_id], state))
            for t_id in taunt_minions
            if t_id in state.objects and self._is_favorable_trade(attacker_id, t_id, state, player_id)
        ]
        if favorable_taunts:
            favorable_taunts.sort(key=lambda x: x[1], reverse=True)
            return favorable_taunts[0][0]

        attacker = state.objects.get(attacker_id)
        if not attacker:
            return taunt_minions[0] if taunt_minions else None

        attacker_power = get_power(attacker, state)
        if CardType.HERO in attacker.characteristics.types:
            player = state.players.get(attacker.controller)
            if player:
                attacker_power = player.weapon_attack

        scored_taunts = []
        for taunt_id in taunt_minions:
            taunt = state.objects.get(taunt_id)
            if not taunt:
                continue

            taunt_health = get_toughness(taunt, state) - taunt.state.damage
            taunt_power = get_power(taunt, state)
            threat = self._score_threat(taunt, state)
            damage_dealt = min(attacker_power, max(taunt_health, 0))
            remaining_health = max(0, taunt_health - attacker_power)
            score = damage_dealt * 8.0 + threat - remaining_health * 3.0

            if has_ability(taunt, 'divine_shield', state) or taunt.state.divine_shield:
                score += 8.0 if attacker_power <= 2 else -4.0
            if CardType.MINION in attacker.characteristics.types:
                score -= taunt_power * 2.0
            if taunt_health <= attacker_power:
                score += 50.0

            scored_taunts.append((score, taunt_id))

        if not scored_taunts:
            return taunt_minions[0] if taunt_minions else None

        scored_taunts.sort(key=lambda x: x[0], reverse=True)
        return scored_taunts[0][1]

    def _is_favorable_trade(self, attacker_id: str, defender_id: str,
                            state: 'GameState', player_id: str = None) -> bool:
        """
        Check if attacking defender is a favorable trade.

        Favorable = We kill it and survive, or both die but theirs is worth more.
        Enhanced at hard+ with overkill prevention, divine shield awareness,
        and value-based trade evaluation.
        """
        from src.engine.types import CardType
        from src.engine.queries import get_power, get_toughness, has_ability

        attacker = state.objects.get(attacker_id)
        defender = state.objects.get(defender_id)

        if not attacker or not defender:
            return False

        attacker_power = get_power(attacker, state)
        is_minion_attacker = CardType.MINION in attacker.characteristics.types

        # Heroes attack with weapon, not base power
        if CardType.HERO in attacker.characteristics.types:
            player = state.players.get(attacker.controller)
            if player:
                attacker_power = player.weapon_attack
        # Hero effective HP is player.life + armor (not toughness - damage)
        if CardType.HERO in attacker.characteristics.types:
            player = state.players.get(attacker.controller)
            attacker_health = (player.life + player.armor) if player else 0
        else:
            attacker_health = get_toughness(attacker, state) - attacker.state.damage

        defender_power = get_power(defender, state)
        defender_health = get_toughness(defender, state) - defender.state.damage

        # Divine shield awareness: can't kill in one hit
        defender_has_shield = (
            has_ability(defender, 'divine_shield', state) or defender.state.divine_shield
        )

        settings = self._get_hs_settings(player_id) if player_id else self.HS_DIFFICULTY_SETTINGS.get('medium')

        if defender_has_shield and settings.get('use_board_eval'):
            # With divine shield, first hit pops shield, no damage
            # Only favorable if we survive and can attack again (windfury)
            if has_ability(attacker, 'windfury', state) and attacker_power >= defender_health:
                # Windfury: first hit pops shield, second hit kills
                we_kill = True
                we_survive = defender_power < attacker_health
            else:
                we_kill = False  # Can't kill through shield in one attack
                we_survive = defender_power < attacker_health
                # Still might be worth popping shield with small minions
                if is_minion_attacker and attacker_power <= 2 and we_survive:
                    return True  # Small minion popping shield is fine
                return False
        else:
            we_kill = attacker_power >= defender_health
            we_survive = defender_power < attacker_health

        # We kill it and survive — generally favorable
        if we_kill and we_survive:
            # Overkill prevention (hard+)
            if settings.get('use_board_eval') and is_minion_attacker:
                if attacker_power >= 6 and defender_health <= 1:
                    return False  # Don't waste big minion on 1-health target
            return True

        # Both die — check if the trade is worth it
        if we_kill and not we_survive:
            if settings.get('use_board_eval') and is_minion_attacker:
                # Value trading: only if their minion is worth >= 1.2x ours
                att_value = self._calculate_minion_value(attacker, state)
                def_value = self._calculate_minion_value(defender, state)
                return def_value >= att_value * 1.2

            # Basic: stat comparison
            defender_stats = defender_power + defender_health
            attacker_stats = attacker_power + attacker_health
            return defender_stats >= attacker_stats

        return False

    async def _execute_attack(self, attacker_id: str, target_id: str, game) -> list['Event']:
        """Execute an attack; [] when the rule refuses it."""
        attacker = game.state.objects.get(attacker_id)
        if attacker is None:
            return []
        return attack(game, attacker.controller, attacker_id, target_id).events

    # ─── Deck Archetype Detection ────────────────────────────────

    def _detect_deck_archetype(self, player_id: str, state: 'GameState') -> str:
        """
        Detect deck archetype based on card costs and types.

        Heuristic:
        - Aggro: >60% cards cost <= 3 mana
        - Control: >30% spells
        - Default: midrange

        Cached per player per game.
        """
        forced_archetype = self._get_forced_archetype(player_id)
        if forced_archetype:
            return forced_archetype

        if player_id in self._cached_archetype:
            return self._cached_archetype[player_id]

        from src.engine.types import CardType

        total_cards = 0
        cheap_cards = 0
        spell_count = 0

        for zone_name in [f'hand_{player_id}', f'library_{player_id}']:
            zone = state.zones.get(zone_name)
            if not zone:
                continue
            for card_id in zone.objects:
                card = state.objects.get(card_id)
                if not card:
                    continue
                total_cards += 1
                cost = self._get_mana_cost(card, state, player_id)
                if cost <= 3:
                    cheap_cards += 1
                if CardType.SPELL in card.characteristics.types:
                    spell_count += 1

        if total_cards == 0:
            archetype = 'midrange'
        elif cheap_cards / total_cards > 0.6:
            archetype = 'aggro'
        elif spell_count / total_cards > 0.3:
            archetype = 'control'
        else:
            archetype = 'midrange'

        self._cached_archetype[player_id] = archetype
        return archetype

    # ─── Helpers ─────────────────────────────────────────────────

    def _get_opponent_id(self, state: 'GameState', player_id: str) -> Optional[str]:
        """Get the opponent's player ID."""
        for pid in state.players:
            if pid != player_id:
                return pid
        return None

    def _board_has_card(self, state: 'GameState', player_id: str, card_name: str) -> bool:
        """Check if a card with the given name is on the board under player's control."""
        from src.engine.types import CardType

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return False

        name_lower = card_name.lower()
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.controller == player_id:
                if CardType.MINION in obj.characteristics.types:
                    obj_name = ''
                    if obj.card_def and obj.card_def.name:
                        obj_name = obj.card_def.name.lower()
                    if obj_name == name_lower:
                        return True
        return False

    def _get_friendly_minions(self, state: 'GameState', player_id: str) -> list[str]:
        """Get all friendly minion IDs on the battlefield."""
        from src.engine.types import CardType

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return []

        result = []
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.controller == player_id and CardType.MINION in obj.characteristics.types:
                result.append(obj_id)
        return result

    def _count_enemy_minions(self, state: 'GameState', player_id: str) -> int:
        """Count how many minions opponents control."""
        from src.engine.types import CardType
        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return 0

        count = 0
        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.controller != player_id:
                if CardType.MINION in obj.characteristics.types:
                    count += 1

        return count

    def _get_enemy_taunt_minions(self, state: 'GameState', player_id: str) -> list[str]:
        """Find all enemy minions with Taunt."""
        from src.engine.types import CardType
        from src.engine.queries import has_ability

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return []

        taunt_minions = []

        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller == player_id:
                continue

            if CardType.MINION in obj.characteristics.types:
                # Stealthed taunts don't enforce taunt (can't be targeted)
                if has_ability(obj, 'taunt', state) and not obj.state.stealth:
                    taunt_minions.append(obj_id)

        return taunt_minions

    def _get_enemy_minions(self, state: 'GameState', player_id: str) -> list[str]:
        """Get all targetable enemy minions (excludes stealthed)."""
        from src.engine.types import CardType

        battlefield = state.zones.get('battlefield')
        if not battlefield:
            return []

        enemy_minions = []

        for obj_id in battlefield.objects:
            obj = state.objects.get(obj_id)
            if not obj or obj.controller == player_id:
                continue

            if CardType.MINION in obj.characteristics.types:
                # Can't target stealthed minions
                if obj.state.stealth:
                    continue
                enemy_minions.append(obj_id)

        return enemy_minions
