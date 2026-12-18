"""
Pokemon TCG AI — PokemonAIAdapter

7-phase turn execution: abilities → supporter → basics → evolve →
energy → items → retreat → attack.

Imports scoring/lethal helpers as free functions to keep the class thin.
"""
import random
from typing import Optional, TYPE_CHECKING

from src.engine.types import (
    GameState, Event, ZoneType, CardType, PokemonType,
)
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_legal_actions import apply_pokemon_action, with_a_discard_named
from src.engine.pokemon_status import can_attack, can_retreat

from src.ai.pokemon.context import TurnContext, EnergyPlan
import src.ai.pokemon.lethal as _lethal_mod
import src.ai.pokemon.scoring as _scoring_mod

if TYPE_CHECKING:
    from src.engine.types import GameObject


# Pokemon type effectiveness chart: attacker_type -> list of weak defender types
WEAKNESS_CHART: dict[str, list[str]] = {
    PokemonType.FIRE.value: [PokemonType.GRASS.value, PokemonType.METAL.value],
    PokemonType.WATER.value: [PokemonType.FIRE.value],
    PokemonType.GRASS.value: [PokemonType.WATER.value],
    PokemonType.LIGHTNING.value: [PokemonType.WATER.value],
    PokemonType.PSYCHIC.value: [PokemonType.FIGHTING.value],
    PokemonType.FIGHTING.value: [PokemonType.LIGHTNING.value, PokemonType.DARKNESS.value],
    PokemonType.DARKNESS.value: [PokemonType.PSYCHIC.value],
    PokemonType.METAL.value: [PokemonType.PSYCHIC.value],
}


class PokemonAIAdapter:
    """
    Adapter that lets the AI play the Pokemon TCG.

    Handles turn execution for AI players in Pokemon mode:
    1. Use Abilities (if beneficial)
    2. Play Supporter (best available, 1 per turn)
    3. Play Basic Pokemon to bench (set up evolutions)
    4. Evolve Pokemon (upgrade when possible)
    5. Attach Energy (to Pokemon most likely to attack soon)
    6. Play Items (beneficial effects)
    7. Retreat if favorable (switch in better attacker)
    8. Attack (choose best attack by damage/effect)
    9. End turn
    """

    # Difficulty settings tuned for Pokemon TCG decision-making
    DEFAULT_DIFFICULTY = "medium"
    PKM_DIFFICULTY_SETTINGS = {
        'easy': {
            'random_factor': 0.5,
            'mistake_chance': 0.25,
            'use_context': False,
            'use_opening_active_selection': False,
            'use_energy_commitment': False,
            'use_trainer_registry': False,
            'use_retreat_analysis': False,
            'use_ko_math': False,
            'use_prize_strategy': False,
            'use_lethal_check': False,
            'use_weakness_aware': False,
            'use_board_eval': False,
            'use_evolution_priority': False,
            'use_ability_eval': False,
            'use_anti_lethal': False,
            'use_action_reordering': False,
            'use_smart_retreat': False,
            'use_energy_planning': False,
            'use_prize_tracking': False,
        },
        'medium': {
            'random_factor': 0.15,
            'mistake_chance': 0.08,
            'use_context': True,
            # Gap-closure: enabled at medium so utility Basics like Voidmage
            # Apprentice (60 HP / 1{P} energy-denial) can win the opening
            # Active slot over a worse stat-line Basic like Lazlet. Without
            # this the AI defaults to deck-order, which always opens Lazlet
            # in Dimir and Voidmage never reaches Active.
            'use_opening_active_selection': True,
            'use_energy_commitment': False,
            'use_trainer_registry': True,
            'use_retreat_analysis': True,
            'use_ko_math': False,
            'use_prize_strategy': False,
            'use_lethal_check': False,
            'use_weakness_aware': True,
            'use_board_eval': True,
            'use_evolution_priority': True,
            'use_ability_eval': False,
            'use_anti_lethal': False,
            'use_action_reordering': False,
            'use_smart_retreat': False,
            'use_energy_planning': True,
            'use_prize_tracking': False,
        },
        'hard': {
            'random_factor': 0.03,
            'mistake_chance': 0.01,
            'use_context': True,
            'use_opening_active_selection': False,
            'use_energy_commitment': True,
            'use_trainer_registry': True,
            'use_retreat_analysis': True,
            'use_ko_math': True,
            'use_prize_strategy': True,
            'use_lethal_check': True,
            'use_weakness_aware': True,
            'use_board_eval': True,
            'use_evolution_priority': True,
            'use_ability_eval': True,
            'use_anti_lethal': False,
            'use_action_reordering': False,
            'use_smart_retreat': True,
            'use_energy_planning': True,
            'use_prize_tracking': True,
        },
        'ultra': {
            'random_factor': 0.0,
            'mistake_chance': 0.0,
            'use_context': True,
            'use_energy_commitment': True,
            'use_trainer_registry': True,
            'use_retreat_analysis': True,
            'use_ko_math': True,
            'use_prize_strategy': True,
            'use_lethal_check': True,
            'use_weakness_aware': True,
            'use_board_eval': True,
            'use_evolution_priority': True,
            'use_ability_eval': True,
            'use_anti_lethal': True,
            'use_action_reordering': True,
            'use_smart_retreat': True,
            'use_energy_planning': True,
            'use_prize_tracking': True,
            'use_resource_conservation': True,
            'use_setup_consistency': True,
            'use_opening_active_selection': True,
            'use_attack_pressure': True,
        },
    }

    def __init__(self, difficulty: str = DEFAULT_DIFFICULTY,
                 bias: Optional[str] = None):
        self.difficulty = str(difficulty or self.DEFAULT_DIFFICULTY).strip().lower()
        # Per-player difficulty overrides (for bot-vs-bot with different levels)
        self.player_difficulties: dict[str, str] = {}
        # Bias preset — orthogonal axis to difficulty. Controls *style*
        # (which archetype the AI prefers). See src/ai/pokemon/biases.py
        # for the registered POKEMON_BIAS_PRESETS dict.
        self.bias: str = str(bias).strip().lower() if bias else 'balanced'
        self.player_biases: dict[str, str] = {}
        self._energy_plans: dict[str, EnergyPlan] = {}
        self._current_context: Optional[TurnContext] = None

    # ── PendingChoice integration (Phase 1a) ─────────────────────

    def make_choice(self, player_id: str, choice, state) -> list:
        """Answer a PendingChoice for a bot seat with the selected option ids.

        A Pokémon choice (``src/engine/pokemon_choices.py``) goes by its kind
        to this bot's chooser, given the option ids where the chooser takes
        them. Its pick is the answer when it is one of the options; otherwise,
        and for a kind with no chooser, the answer is the choice's default,
        which may be no option for a pick that allows none. Any other choice
        (Beyond Ravnica's) goes to ``choices.dispatch_choice``.
        """
        from src.engine.pokemon_choices import PokemonChoice, choice_kind

        kind = choice_kind(choice)
        if kind is None:
            from .choices import dispatch_choice
            return dispatch_choice(player_id, choice, state)
        ids = [option["id"] for option in choice.options]
        choosers = {
            PokemonChoice.OPENING_ACTIVE: lambda: self.choose_setup_active(player_id, state, ids),
            PokemonChoice.PROMOTE: lambda: self.choose_promote(player_id, state),
            PokemonChoice.SWITCH: lambda: self.choose_promote(player_id, state),
            PokemonChoice.BOSS_ORDERS: lambda: self.choose_boss_target(player_id, state, ids),
            PokemonChoice.POTION: lambda: self.choose_potion_target(player_id, state, ids),
            PokemonChoice.NEST_BALL: lambda: self.choose_nest_ball_target(player_id, state, ids),
        }
        chooser = choosers.get(kind)
        picked = chooser() if chooser else None
        if picked in ids:
            return [picked]
        return list(choice.callback_data.get("heuristic_pick") or [])

    # ── Helpers ──────────────────────────────────────────────────

    def _get_difficulty(self, player_id: str = None) -> str:
        if player_id and player_id in self.player_difficulties:
            return str(self.player_difficulties[player_id]).strip().lower()
        return self.difficulty

    def _get_bias(self, player_id: str = None) -> str:
        """Return the active bias preset name for ``player_id``."""
        if player_id and player_id in self.player_biases:
            return str(self.player_biases[player_id]).strip().lower()
        return self.bias

    def get_bias_preset(self, player_id: str = None) -> dict:
        """Return the resolved bias preset dict for ``player_id``."""
        from src.ai.pokemon.biases import get_preset
        return get_preset(self._get_bias(player_id))

    def set_player_bias(self, player_id: str, bias: str) -> None:
        """Override the bias preset for one player (for AI-vs-AI matchups
        where each side runs a different archetype)."""
        self.player_biases[player_id] = str(bias).strip().lower()

    def _get_settings(self, player_id: str = None) -> dict:
        diff = self._get_difficulty(player_id)
        return self.PKM_DIFFICULTY_SETTINGS.get(
            diff,
            self.PKM_DIFFICULTY_SETTINGS[self.DEFAULT_DIFFICULTY],
        )

    def _opponent_id(self, state: GameState, player_id: str) -> Optional[str]:
        for pid in state.players:
            if pid != player_id:
                return pid
        return None

    # ── Zone Queries ─────────────────────────────────────────────

    def _get_hand(self, state: GameState, player_id: str) -> list[str]:
        zone = state.zones.get(f"hand_{player_id}")
        return list(zone.objects) if zone else []

    def _get_active(self, state: GameState, player_id: str) -> Optional[str]:
        zone = state.zones.get(f"active_spot_{player_id}")
        if zone and zone.objects:
            return zone.objects[0]
        return None

    def _get_bench(self, state: GameState, player_id: str) -> list[str]:
        zone = state.zones.get(f"bench_{player_id}")
        return list(zone.objects) if zone else []

    def _get_all_in_play(self, state: GameState, player_id: str) -> list[str]:
        """All Pokemon in active spot + bench for player."""
        result = []
        active = self._get_active(state, player_id)
        if active:
            result.append(active)
        result.extend(self._get_bench(state, player_id))
        return result

    def _remaining_hp(self, pokemon: 'GameObject') -> int:
        """Remaining HP = max HP - (damage_counters * 10)."""
        hp = 0
        if pokemon.card_def:
            hp = pokemon.card_def.hp or 0
        return max(0, hp - pokemon.state.damage_counters * 10)

    def _max_hp(self, pokemon: 'GameObject') -> int:
        if pokemon.card_def:
            return pokemon.card_def.hp or 0
        return 0

    def choose_setup_active(self, player_id: str, state: GameState,
                            basic_ids: list[str]) -> Optional[str]:
        """Choose an opening Active Pokemon for stronger profiles.

        Gap-closure: the gate was previously ``use_setup_consistency AND
        use_opening_active_selection`` — too restrictive. The two flags
        controlled the same downstream behavior, so requiring both meant
        only ``ultra`` difficulty got smart opener selection. Loosened to a
        single ``use_opening_active_selection`` gate; ``medium`` now flips
        that True so the spice-card Basics (Voidmage Apprentice) can win
        the opener over a worse stat-line core Basic.
        """
        settings = self._get_settings(player_id)
        if not settings.get('use_opening_active_selection'):
            return None

        best_id = None
        best_score = -999.0
        for card_id in basic_ids:
            pokemon = state.objects.get(card_id)
            if not pokemon or not pokemon.card_def:
                continue

            hp = pokemon.card_def.hp or 0
            score = hp / 8.0
            score -= (pokemon.card_def.retreat_cost or 0) * 4.0

            attacks = pokemon.card_def.attacks or []
            for attack in attacks:
                damage = attack.get('damage', 0)
                total_cost = sum(
                    req.get('count', 0)
                    for req in attack.get('cost', [])
                )
                if total_cost <= 1:
                    score += 12.0 + damage / 4.0
                elif total_cost == 2:
                    score += 6.0 + damage / 6.0
                if damage >= 50:
                    score += 8.0

            if pokemon.card_def.is_ex:
                score -= 6.0
            if hp <= 60 and not any(
                    attack.get('damage', 0) >= 30 for attack in attacks):
                score -= 8.0

            # Gap-closure: utility-attacker Basics that have a low-cost
            # disruption attack (energy denial, hand reveal, etc.) score
            # higher as openers than their raw stat line suggests. A 1-energy
            # attack that strips opp Active's energy slows the opp's setup
            # by 1-2 turns even though it only deals 10 damage. Without
            # this bonus, Voidmage Apprentice never wins the opener in
            # Dimir vs a Mirklet (70 HP / 30 dmg) or Aurelet.
            for attack in attacks:
                total_cost = sum(req.get('count', 0)
                                 for req in attack.get('cost', []))
                if total_cost > 1 or not attack.get('effect_fn'):
                    continue
                text = (attack.get('text', '') or '').lower()
                if any(k in text for k in (
                    'discard', 'energy from your opponent',
                    'reveals their hand', 'put it into the lost zone',
                )):
                    score += 15.0
                    break

            if score > best_score:
                best_score = score
                best_id = card_id

        return best_id

    def choose_boss_target(self, player_id: str, state: GameState,
                           candidates: list[str] | None = None) -> Optional[str]:
        """Choose the best opposing Bench target for Boss's Orders."""
        settings = self._get_settings(player_id)
        if not (settings.get('use_prize_strategy') or settings.get('use_ko_math')):
            return None

        opp_id = self._opponent_id(state, player_id)
        if not opp_id:
            return None

        candidate_ids = list(candidates) if candidates is not None else self._get_bench(state, opp_id)
        if not candidate_ids:
            return None

        my_active_id = self._get_active(state, player_id)
        my_player = state.players.get(player_id)
        my_prizes = my_player.prizes_remaining if my_player else 6
        combat_mgr = PokemonCombatManager(state)
        available_attacks = (
            combat_mgr.get_available_attacks(my_active_id) if my_active_id else []
        )

        best_id = None
        best_score = -9999.0
        for target_id in candidate_ids:
            target = state.objects.get(target_id)
            if not target or not target.card_def:
                continue

            remaining_hp = self._remaining_hp(target)
            prize_value = target.card_def.prize_count or 1
            best_damage = 0
            for attack in available_attacks:
                damage = attack.get('damage', 0)
                if damage <= 0:
                    continue
                best_damage = max(
                    best_damage,
                    combat_mgr.calculate_damage(my_active_id, target_id, damage),
                )

            can_ko = best_damage >= remaining_hp > 0
            score = prize_value * 24.0
            score += target.state.damage_counters * 3.0
            score -= max(0, remaining_hp - best_damage) / 8.0

            if can_ko:
                score += 55.0
                if my_prizes <= prize_value:
                    score += 120.0
                elif prize_value >= 2:
                    score += 25.0
            elif target.card_def.is_ex:
                score += 10.0

            if score > best_score:
                best_score = score
                best_id = target_id

        return best_id

    def choose_potion_target(self, player_id: str, state: GameState,
                             candidates: list[str] | None = None) -> Optional[str]:
        """Choose the Pokemon that gains the most from a 30-damage heal."""
        settings = self._get_settings(player_id)
        if not (settings.get('use_prize_strategy') or settings.get('use_anti_lethal')):
            return None

        candidate_ids = list(candidates) if candidates is not None else self._get_all_in_play(state, player_id)
        if not candidate_ids:
            return None

        ctx = self._current_context or self._build_turn_context(player_id, state)
        active_id = self._get_active(state, player_id)
        incoming = ctx.opp_estimated_max_damage

        best_id = None
        best_score = 0.0
        for pkm_id in candidate_ids:
            pokemon = state.objects.get(pkm_id)
            if not pokemon or not pokemon.card_def or pokemon.state.damage_counters <= 0:
                continue

            heal_counters = min(3, pokemon.state.damage_counters)
            remaining = self._remaining_hp(pokemon)
            healed_remaining = remaining + heal_counters * 10
            score = heal_counters * 8.0

            if pkm_id == active_id:
                score += 10.0
                if incoming and remaining <= incoming < healed_remaining:
                    score += 55.0

            if pokemon.card_def.is_ex:
                score += 8.0
                if incoming and remaining <= incoming < healed_remaining:
                    score += 10.0

            score += min(10.0, self._max_hp(pokemon) / 30.0)
            if score > best_score:
                best_score = score
                best_id = pkm_id

        return best_id

    def choose_nest_ball_target(self, player_id: str, state: GameState,
                                candidates: list[str] | None = None) -> Optional[str]:
        """Choose the best Basic Pokemon to fetch with Nest Ball."""
        settings = self._get_settings(player_id)
        if not settings.get('use_evolution_priority'):
            return None

        candidate_ids = list(candidates or [])
        if not candidate_ids:
            return None

        hand = self._get_hand(state, player_id)
        hand_evolutions = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if (obj and obj.card_def
                    and obj.card_def.evolution_stage in {"Stage 1", "Stage 2"}):
                hand_evolutions.append(obj.card_def)

        best_id = None
        best_score = -999.0
        for card_id in candidate_ids:
            pokemon = state.objects.get(card_id)
            if not pokemon or not pokemon.card_def:
                continue
            score = (pokemon.card_def.hp or 0) / 10.0
            for evolution in hand_evolutions:
                if evolution.evolves_from == pokemon.name:
                    score += 60.0
                    if evolution.is_ex:
                        score += 20.0
                elif evolution.evolution_stage == "Stage 2":
                    score += 8.0
            if pokemon.card_def.is_ex:
                score += 6.0
            if score > best_score:
                best_score = score
                best_id = card_id

        return best_id

    # ── Scoring / lethal delegates ────────────────────────────────

    def _estimate_damage(self, attacker: 'GameObject', defender: 'GameObject',
                         base_damage: int, state: GameState) -> int:
        return _scoring_mod._estimate_damage(attacker, defender, base_damage, state)

    def _score_attacker(self, pokemon: 'GameObject', state: GameState,
                        player_id: str) -> float:
        return _scoring_mod._score_attacker(self, pokemon, state, player_id)

    def _score_attack(self, attacker: 'GameObject', attack: dict,
                      state: GameState, player_id: str) -> float:
        return _scoring_mod._score_attack(self, attacker, attack, state, player_id)

    def _score_evolution(self, base: 'GameObject', evolution: 'GameObject',
                         state: GameState, player_id: str) -> float:
        return _scoring_mod._score_evolution(self, base, evolution, state, player_id)

    def _score_basic_play(self, card: 'GameObject', state: GameState,
                          player_id: str) -> float:
        return _scoring_mod._score_basic_play(self, card, state, player_id)

    def _score_energy_attachment(self, energy: 'GameObject', pokemon: 'GameObject',
                                 state: GameState, player_id: str) -> float:
        return _scoring_mod._score_energy_attachment(self, energy, pokemon, state, player_id)

    def _score_investment_target(self, pokemon: 'GameObject', attack: dict,
                                 attack_index: int, ctx: TurnContext,
                                 state: GameState) -> float:
        return _scoring_mod._score_investment_target(self, pokemon, attack, attack_index, ctx, state)

    def _score_trainer(self, card: 'GameObject', state: GameState,
                       player_id: str) -> float:
        return _scoring_mod._score_trainer(self, card, state, player_id)

    def _score_trainer_text_fallback(self, card: 'GameObject', state: GameState,
                                     player_id: str) -> float:
        return _scoring_mod._score_trainer_text_fallback(self, card, state, player_id)

    def _compute_retreat_urgency(self, active_id: str, ctx: TurnContext,
                                 state: GameState) -> float:
        return _scoring_mod._compute_retreat_urgency(self, active_id, ctx, state)

    def _check_lethal(self, ctx: TurnContext, state: GameState,
                      player_id: str) -> Optional[dict]:
        return _lethal_mod._check_lethal(self, ctx, state, player_id)

    async def _execute_lethal_sequence(self, lethal: dict, player_id: str,
                                       state: GameState, game) -> list[Event]:
        return await _lethal_mod._execute_lethal_sequence(self, lethal, player_id, state, game)

    def _opponent_near_lethal(self, ctx: TurnContext, state: GameState,
                              player_id: str) -> bool:
        return _lethal_mod._opponent_near_lethal(ctx, state, player_id)

    # ══════════════════════════════════════════════════════════════
    #  TURN CONTEXT
    # ══════════════════════════════════════════════════════════════

    def _build_turn_context(self, player_id: str, state: GameState) -> TurnContext:
        """Compute board analysis for the current turn."""
        ctx = TurnContext()
        energy_system = PokemonEnergySystem(state)
        combat_mgr = PokemonCombatManager(state)

        # My state
        ctx.my_active = self._get_active(state, player_id)
        ctx.my_bench = self._get_bench(state, player_id)

        # Categorize hand
        for card_id in self._get_hand(state, player_id):
            obj = state.objects.get(card_id)
            if not obj:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            if CardType.ENERGY in types:
                ctx.my_hand_energy.append(card_id)
            elif CardType.POKEMON in types:
                if obj.card_def and obj.card_def.evolves_from:
                    ctx.my_hand_evolutions.append(card_id)
                else:
                    ctx.my_hand_basics.append(card_id)
            elif CardType.SUPPORTER in types:
                ctx.my_hand_supporters.append(card_id)
            elif CardType.ITEM in types or CardType.POKEMON_TOOL in types:
                ctx.my_hand_items.append(card_id)
                if obj.card_def and obj.card_def.name == 'Switch':
                    ctx.has_switch_in_hand = True

        player = state.players.get(player_id)
        ctx.my_prizes_remaining = player.prizes_remaining if player else 6

        # Opponent state
        ctx.opp_id = self._opponent_id(state, player_id) or ''
        if ctx.opp_id:
            ctx.opp_active = self._get_active(state, ctx.opp_id)
            ctx.opp_bench = self._get_bench(state, ctx.opp_id)
            opp_player = state.players.get(ctx.opp_id)
            ctx.opp_prizes_remaining = opp_player.prizes_remaining if opp_player else 6
            opp_hand = state.zones.get(f"hand_{ctx.opp_id}")
            ctx.opp_hand_size = len(opp_hand.objects) if opp_hand else 0

            # Item 4: cross-turn opp deck observation. Accumulates the set
            # of pokemon types we've seen opp play across the whole game,
            # persisted on the adapter as `_opp_observation_state`. Used
            # by Lazav-ex-wall detection (LZ_engine bias bumps Lazav ex
            # promotion when opp has shown no Darkness type by turn 5+).
            if not hasattr(self, '_opp_observation_state'):
                self._opp_observation_state: dict[str, set[str]] = {}
            obs = self._opp_observation_state.setdefault(ctx.opp_id, set())
            for opp_obj_id in [ctx.opp_active] + list(ctx.opp_bench):
                if not opp_obj_id:
                    continue
                obj = state.objects.get(opp_obj_id)
                if obj and obj.card_def and obj.card_def.pokemon_type:
                    obs.add(obj.card_def.pokemon_type)
            ctx.opp_observed_types = set(obs)
            # Also surface turn number for "have I had time to see opp's
            # deck?" gating in scorers.
            ctx.turn_number = getattr(state, 'turn_number', 1)

        # Can we KO their active?
        if ctx.my_active and ctx.opp_active:
            opp_obj = state.objects.get(ctx.opp_active)
            if opp_obj:
                opp_remaining = self._remaining_hp(opp_obj)
                for attack in combat_mgr.get_available_attacks(ctx.my_active):
                    dmg = attack.get('damage', 0)
                    if dmg > 0:
                        final_dmg = combat_mgr.calculate_damage(
                            ctx.my_active, ctx.opp_active, dmg)
                        if final_dmg >= opp_remaining:
                            ctx.can_ko_active = True
                            ctx.ko_attack_info = {
                                'attack_index': attack.get('_index', 0),
                                'damage': final_dmg,
                            }
                            break

        # Can opponent KO us?
        if ctx.my_active and ctx.opp_active:
            my_obj = state.objects.get(ctx.my_active)
            opp_obj = state.objects.get(ctx.opp_active)
            if my_obj and opp_obj and opp_obj.card_def:
                my_remaining = self._remaining_hp(my_obj)
                max_dmg = 0
                # Use get_available_attacks to only consider affordable attacks
                for attack in combat_mgr.get_available_attacks(ctx.opp_active):
                    dmg = attack.get('damage', 0)
                    if dmg > 0:
                        final_dmg = combat_mgr.calculate_damage(
                            ctx.opp_active, ctx.my_active, dmg)
                        max_dmg = max(max_dmg, final_dmg)
                ctx.opp_estimated_max_damage = max_dmg
                if max_dmg >= my_remaining:
                    ctx.opp_can_ko_me = True

        # Weakness checks
        if ctx.my_active and ctx.opp_active:
            my_obj = state.objects.get(ctx.my_active)
            opp_obj = state.objects.get(ctx.opp_active)
            if my_obj and my_obj.card_def and opp_obj and opp_obj.card_def:
                if (opp_obj.card_def.pokemon_type and
                        my_obj.card_def.weakness_type == opp_obj.card_def.pokemon_type):
                    ctx.my_weakness_exposed = True
                if (my_obj.card_def.pokemon_type and
                        opp_obj.card_def.weakness_type == my_obj.card_def.pokemon_type):
                    ctx.their_weakness_exposed = True

        # Evolution map: pokemon_name -> [evo_card_ids_in_hand]
        all_mine = ([ctx.my_active] if ctx.my_active else []) + ctx.my_bench
        for pkm_id in all_mine:
            pkm = state.objects.get(pkm_id)
            if not pkm:
                continue
            for evo_id in ctx.my_hand_evolutions:
                evo = state.objects.get(evo_id)
                if evo and evo.card_def and evo.card_def.evolves_from == pkm.name:
                    ctx.evolution_map.setdefault(pkm.name, []).append(evo_id)

        # Energy needs per Pokemon
        for pkm_id in all_mine:
            pkm = state.objects.get(pkm_id)
            if not pkm or not pkm.card_def:
                continue
            attached = energy_system.get_attached_energy(pkm_id)
            total_attached = energy_system.get_total_energy(pkm_id)
            attacks_ready = []
            closest_gap = 999
            best_ready_dmg = 0
            typed_needs: dict[str, int] = {}
            for i, attack in enumerate(pkm.card_def.attacks or []):
                cost = attack.get('cost', [])
                if energy_system.can_pay_cost(pkm_id, cost):
                    attacks_ready.append(i)
                    best_ready_dmg = max(best_ready_dmg, attack.get('damage', 0))
                total_cost = sum(c.get('count', 0) for c in cost)
                gap = max(0, total_cost - total_attached)
                closest_gap = min(closest_gap, gap)
                for req in cost:
                    etype = req.get('type', 'C')
                    count = req.get('count', 0)
                    if etype != 'C':
                        have = attached.get(etype, 0)
                        still_need = max(0, count - have)
                        if still_need > 0:
                            typed_needs[etype] = max(
                                typed_needs.get(etype, 0), still_need)
            ctx.energy_needs[pkm_id] = {
                'typed_needs': typed_needs,
                'attacks_ready': attacks_ready,
                'best_ready_damage': best_ready_dmg,
                'closest_gap': closest_gap if closest_gap < 999 else 0,
            }

        # Prize gap and game phase
        ctx.prize_gap = ctx.opp_prizes_remaining - ctx.my_prizes_remaining
        if ctx.my_prizes_remaining <= 2:
            ctx.game_phase = 'late'
        elif ctx.my_prizes_remaining <= 4:
            ctx.game_phase = 'mid'
        else:
            ctx.game_phase = 'early'

        # Retreat urgency
        if ctx.my_active:
            ctx.retreat_urgency = self._compute_retreat_urgency(
                ctx.my_active, ctx, state)

        return ctx

    # ══════════════════════════════════════════════════════════════
    #  TURN EXECUTION
    # ══════════════════════════════════════════════════════════════

    async def take_turn(self, player_id: str, state: GameState, game) -> list[Event]:
        """
        Execute a full Pokemon TCG turn for the AI.

        Flow: context -> lethal check -> anti-lethal -> normal phases -> energy plan update
        """
        events: list[Event] = []
        turn_mgr = getattr(game, 'turn_manager', None)
        settings = self._get_settings(player_id)

        def _game_over() -> bool:
            return hasattr(game, 'is_game_over') and game.is_game_over()

        # Step 0: Build context
        if settings.get('use_context'):
            self._current_context = self._build_turn_context(player_id, state)
        else:
            self._current_context = None

        # Step 1: LETHAL CHECK — before anything else
        if settings.get('use_lethal_check') and self._current_context:
            lethal = self._check_lethal(self._current_context, state, player_id)
            if lethal:
                lethal_events = await self._execute_lethal_sequence(
                    lethal, player_id, state, game)
                self._current_context = None
                return lethal_events

        # Step 2: ANTI-LETHAL — go defensive if opponent can win
        if settings.get('use_anti_lethal') and self._current_context:
            if self._opponent_near_lethal(self._current_context, state, player_id):
                self._current_context.defensive_mode = True

        # Step 3: Normal turn phases
        max_actions = 30
        context_dirty = False

        for _ in range(max_actions):
            if _game_over():
                break

            # Rebuild context if hand changed significantly
            if context_dirty and settings.get('use_context'):
                self._current_context = self._build_turn_context(
                    player_id, state)
                context_dirty = False

            action_taken = False

            # 1. Use Abilities
            ability_events = self._do_abilities(player_id, state, turn_mgr)
            if ability_events:
                events.extend(ability_events)
                action_taken = True
                if _game_over():
                    break

            # 2. Codex/Ultra: cash setup/search Items before hand-reset
            # Supporters. This preserves Balls, Candy, and guild energy search
            # instead of letting Professor's Research discard them first.
            if settings.get('use_action_reordering'):
                setup_item_events = self._do_play_items(
                    player_id, state, turn_mgr, setup_only=True)
                if setup_item_events:
                    events.extend(setup_item_events)
                    action_taken = True
                    context_dirty = True
                    if _game_over():
                        break
                if context_dirty and settings.get('use_context'):
                    self._current_context = self._build_turn_context(
                        player_id, state)
                    context_dirty = False

            # 3. Play Supporter (1 per turn)
            supporter_events = self._do_play_supporter(
                player_id, state, turn_mgr)
            if supporter_events:
                events.extend(supporter_events)
                action_taken = True
                context_dirty = True  # Hand changed (draw effects)
                if _game_over():
                    break

            # 4. Codex/Ultra: play setup Items before board/energy decisions.
            # Search cards such as Nest Ball and Ultra Ball can change this turn's
            # bench, evolution options, and energy target, so they belong before
            # the rest of main-phase sequencing for stronger profiles.
            if settings.get('use_action_reordering'):
                item_events = self._do_play_items(player_id, state, turn_mgr)
                if item_events:
                    events.extend(item_events)
                    action_taken = True
                    context_dirty = True
                    if _game_over():
                        break

            # 5. Play Basic Pokemon to bench
            basic_events = self._do_play_basics(player_id, state, turn_mgr)
            if basic_events:
                events.extend(basic_events)
                action_taken = True
                if settings.get('use_action_reordering'):
                    context_dirty = True

            # 6. Evolve Pokemon
            evolve_events = self._do_evolve(player_id, state, turn_mgr)
            if evolve_events:
                events.extend(evolve_events)
                action_taken = True
                if settings.get('use_action_reordering'):
                    context_dirty = True

            if (settings.get('use_action_reordering') and context_dirty
                    and settings.get('use_context')):
                self._current_context = self._build_turn_context(
                    player_id, state)
                context_dirty = False

            # 7. Attach Energy (1 per turn)
            energy_events = self._do_attach_energy(player_id, state, turn_mgr)
            if energy_events:
                events.extend(energy_events)
                action_taken = True

            # 8. Medium keeps the historical order. Reordered profiles get a
            # second pass so utility Items drawn by a Supporter/search effect can
            # still be used later in the same turn.
            item_events = self._do_play_items(player_id, state, turn_mgr)
            if item_events:
                events.extend(item_events)
                action_taken = True
                if settings.get('use_action_reordering'):
                    context_dirty = True
                if _game_over():
                    break

            # 9. Retreat if favorable
            retreat_events = self._do_retreat(player_id, state, turn_mgr)
            if retreat_events:
                events.extend(retreat_events)
                action_taken = True

            if not action_taken:
                break

        # 8. Attack (ends the turn)
        if not _game_over():
            attack_events = await self._do_attack(player_id, state, game)
            events.extend(attack_events)

        # Step 4: Update energy plan for next turn
        if settings.get('use_energy_commitment'):
            self._update_energy_plan(player_id, state)

        self._current_context = None
        return events

    # ══════════════════════════════════════════════════════════════
    #  PHASE IMPLEMENTATIONS
    # ══════════════════════════════════════════════════════════════

    # ── 1. Abilities ─────────────────────────────────────────────

    def _do_abilities(self, player_id: str, state: GameState, turn_mgr) -> list[Event]:
        """Use beneficial abilities on in-play Pokemon."""
        settings = self._get_settings(player_id)
        events: list[Event] = []

        for pkm_id in self._get_all_in_play(state, player_id):
            pkm = state.objects.get(pkm_id)
            if not pkm or not pkm.card_def or not pkm.card_def.ability:
                continue

            ability = pkm.card_def.ability

            # Check per-turn usage if flagged
            if getattr(pkm.state, 'ability_used_this_turn', False):
                continue

            effect_fn = ability.get('effect_fn')
            if not effect_fn:
                continue

            # Easy: random chance to skip abilities
            if settings['random_factor'] > 0 and random.random() < settings['random_factor']:
                continue

            # Hard+: evaluate whether the ability is beneficial
            if settings['use_ability_eval']:
                if not self._should_use_ability(pkm, state, player_id):
                    continue

            _ok, _reason, ability_events = apply_pokemon_action(
                state._game, player_id, {"action_type": "PKM_USE_ABILITY", "pokemon_id": pkm_id})
            events.extend(ability_events)

        return events

    def _should_use_ability(self, pokemon: 'GameObject', state: GameState,
                            player_id: str) -> bool:
        """Heuristic: is it beneficial to use this ability now?"""
        ability = pokemon.card_def.ability
        if not ability:
            return False

        ability_text = (ability.get('text', '') or '').lower()

        # Draw abilities: always beneficial unless hand is huge
        if 'draw' in ability_text:
            hand = self._get_hand(state, player_id)
            return len(hand) < 10

        # Heal abilities: beneficial if something is damaged
        if 'heal' in ability_text or 'remove' in ability_text:
            for pkm_id in self._get_all_in_play(state, player_id):
                pkm = state.objects.get(pkm_id)
                if pkm and pkm.state.damage_counters > 0:
                    return True
            return False

        # Damage abilities: always use
        if 'damage' in ability_text:
            return True

        # Energy acceleration: always use
        if 'energy' in ability_text:
            return True

        # Default: use it
        return True

    # ── 2. Supporter ─────────────────────────────────────────────

    def _do_play_supporter(self, player_id: str, state: GameState,
                           turn_mgr) -> list[Event]:
        """Play the best available Supporter card (1 per turn)."""
        player = state.players.get(player_id)
        if not player or player.supporter_played_this_turn:
            return []

        hand = self._get_hand(state, player_id)
        supporters = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if not obj:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            if CardType.SUPPORTER in types:
                score = self._score_trainer(obj, state, player_id)
                supporters.append((card_id, score))

        if not supporters:
            return []

        settings = self._get_settings(player_id)
        if settings['random_factor'] > 0:
            for i in range(len(supporters)):
                cid, sc = supporters[i]
                supporters[i] = (cid, sc + random.uniform(0, settings['random_factor'] * 30))

        supporters.sort(key=lambda x: x[1], reverse=True)

        # Mistake chance: suboptimal pick
        if len(supporters) >= 2 and random.random() < settings['mistake_chance']:
            chosen_id = random.choice(supporters[1:])[0]
        else:
            chosen_id = supporters[0][0]
            if ((settings.get('use_resource_conservation') or settings.get('use_prize_strategy'))
                    and supporters[0][1] <= 0):
                return []

        return apply_pokemon_action(
            state._game, player_id, {"action_type": "PKM_PLAY_SUPPORTER", "card_id": chosen_id})[2]

    # ── 3. Play Basics ───────────────────────────────────────────

    def _do_play_basics(self, player_id: str, state: GameState,
                        turn_mgr) -> list[Event]:
        """Play Basic Pokemon from hand to bench."""
        events: list[Event] = []
        bench = self._get_bench(state, player_id)

        if len(bench) >= 5:
            return events

        hand = self._get_hand(state, player_id)
        basics = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if not obj:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            if CardType.POKEMON not in types:
                continue
            if not obj.card_def or obj.card_def.evolution_stage != "Basic":
                continue
            basics.append((card_id, self._score_basic_play(obj, state, player_id)))

        if not basics:
            return events

        settings = self._get_settings(player_id)
        if settings['random_factor'] > 0:
            for i in range(len(basics)):
                cid, sc = basics[i]
                basics[i] = (cid, sc + random.uniform(0, settings['random_factor'] * 20))

        basics.sort(key=lambda x: x[1], reverse=True)

        slots = 5 - len(bench)
        for card_id, score in basics[:slots]:
            if ((settings.get('use_prize_strategy') or settings.get('use_resource_conservation'))
                    and score <= 0):
                continue
            events.extend(apply_pokemon_action(
                state._game, player_id, {"action_type": "PKM_PLAY_BASIC", "card_id": card_id})[2])

        return events

    # ── 4. Evolution ─────────────────────────────────────────────

    def _do_evolve(self, player_id: str, state: GameState,
                   turn_mgr) -> list[Event]:
        """Evolve Pokemon when possible."""
        events: list[Event] = []
        hand = self._get_hand(state, player_id)

        # Collect evolution cards in hand
        evo_cards = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if not obj or not obj.card_def:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            if CardType.POKEMON not in types:
                continue
            if not obj.card_def.evolves_from:
                continue
            evo_cards.append((card_id, obj))

        if not evo_cards:
            return events

        # Find targets for each evolution card
        in_play = self._get_all_in_play(state, player_id)

        for evo_id, evo_obj in evo_cards:
            best_target = None
            best_score = -1.0

            for pkm_id in in_play:
                pkm = state.objects.get(pkm_id)
                if not pkm:
                    continue

                # Check legality via turn manager
                if turn_mgr and hasattr(turn_mgr, 'can_evolve'):
                    ok, _ = turn_mgr.can_evolve(pkm_id, evo_id)
                    if not ok:
                        continue
                else:
                    # Fallback: name match
                    if pkm.name != evo_obj.card_def.evolves_from:
                        continue
                    if pkm.state.turns_in_play < 1:
                        continue
                    if pkm.state.evolved_this_turn:
                        continue

                score = self._score_evolution(pkm, evo_obj, state, player_id)
                if score > best_score:
                    best_score = score
                    best_target = pkm_id

            if best_target:
                events.extend(apply_pokemon_action(
                    state._game, player_id,
                    {"action_type": "PKM_EVOLVE", "card_id": evo_id, "target_id": best_target})[2])
                # Refresh in_play since the evolved Pokemon changed
                in_play = self._get_all_in_play(state, player_id)

        return events

    # ── 5. Energy Attachment ─────────────────────────────────────

    def _do_attach_energy(self, player_id: str, state: GameState,
                          turn_mgr) -> list[Event]:
        """Attach one energy card from hand to the best target."""
        player = state.players.get(player_id)
        if not player or player.energy_attached_this_turn:
            return []

        hand = self._get_hand(state, player_id)
        energy_cards = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if not obj:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            if CardType.ENERGY in types:
                energy_cards.append(card_id)

        if not energy_cards:
            return []

        in_play = self._get_all_in_play(state, player_id)
        if not in_play:
            return []

        settings = self._get_settings(player_id)

        # Energy commitment mode: use multi-turn planning
        if settings.get('use_energy_commitment') and self._current_context:
            target_id = self._select_energy_target(
                self._current_context, state, player_id, energy_cards)
            if target_id:
                best_energy = self._pick_best_energy_for_target(
                    target_id, energy_cards, state)
                if best_energy:
                    return apply_pokemon_action(
                        state._game, player_id,
                        {"action_type": "PKM_ATTACH_ENERGY", "energy_id": best_energy, "target_id": target_id})[2]

        # Greedy fallback: score each (energy, target) pair
        best_pair: Optional[tuple[str, str]] = None
        best_score = -999.0

        for energy_id in energy_cards:
            energy_obj = state.objects.get(energy_id)
            if not energy_obj:
                continue

            for pkm_id in in_play:
                pkm = state.objects.get(pkm_id)
                if not pkm:
                    continue
                score = self._score_energy_attachment(
                    energy_obj, pkm, state, player_id
                )
                if score > best_score:
                    best_score = score
                    best_pair = (energy_id, pkm_id)

        if not best_pair:
            return []

        return apply_pokemon_action(
            state._game, player_id,
            {"action_type": "PKM_ATTACH_ENERGY", "energy_id": best_pair[0], "target_id": best_pair[1]})[2]

    def _select_energy_target(self, ctx: TurnContext, state: GameState,
                              player_id: str, energy_cards: list[str]) -> Optional[str]:
        """Select the best Pokemon to attach energy to (multi-turn planning)."""
        energy_system = PokemonEnergySystem(state)

        # Priority 1: Lethal setup — attachment enables KO this turn
        if ctx.my_active and ctx.opp_active:
            active = state.objects.get(ctx.my_active)
            opp = state.objects.get(ctx.opp_active)
            if active and opp and active.card_def and opp.card_def:
                opp_remaining = self._remaining_hp(opp)
                for attack in (active.card_def.attacks or []):
                    dmg = attack.get('damage', 0)
                    cost = attack.get('cost', [])
                    if dmg <= 0:
                        continue
                    final_dmg = self._estimate_damage(active, opp, dmg, state)
                    if final_dmg >= opp_remaining:
                        if not energy_system.can_pay_cost(ctx.my_active, cost):
                            attached = energy_system.get_attached_energy(ctx.my_active)
                            for eid in energy_cards:
                                e_obj = state.objects.get(eid)
                                if e_obj:
                                    e_type = energy_system._get_energy_type(e_obj)
                                    test = dict(attached)
                                    test[e_type] = test.get(e_type, 0) + 1
                                    if self._can_pay_with(test, cost):
                                        return ctx.my_active

        if self._get_settings(player_id).get('use_prize_strategy'):
            recovery_target = self._select_recovery_energy_target(
                ctx, state, player_id, energy_cards)
            if recovery_target:
                return recovery_target

        if self._get_settings(player_id).get('use_attack_pressure'):
            pressure_target = self._select_pressure_energy_target(
                ctx, state, player_id, energy_cards)
            if pressure_target:
                return pressure_target

        # Priority 2: Follow existing plan
        plan = self._energy_plans.get(player_id)
        if plan and self._is_energy_plan_valid(plan, state):
            target = state.objects.get(plan.target_pokemon_id)
            if target:
                needs = ctx.energy_needs.get(plan.target_pokemon_id, {})
                typed_needs = needs.get('typed_needs', {})
                for eid in energy_cards:
                    e_obj = state.objects.get(eid)
                    if e_obj:
                        e_type = energy_system._get_energy_type(e_obj)
                        if e_type in typed_needs or not typed_needs:
                            return plan.target_pokemon_id

        # Priority 3: Evaluate new targets
        all_targets = ([ctx.my_active] if ctx.my_active else []) + ctx.my_bench
        best_id = None
        best_score = -999.0

        for pkm_id in all_targets:
            pkm = state.objects.get(pkm_id)
            if not pkm or not pkm.card_def:
                continue
            for i, attack in enumerate(pkm.card_def.attacks or []):
                score = self._score_investment_target(pkm, attack, i, ctx, state)
                if score > best_score:
                    best_score = score
                    best_id = pkm_id
                    # Create/update energy plan
                    cost = attack.get('cost', [])
                    typed_needed = ''
                    for req in cost:
                        if req.get('type', 'C') != 'C':
                            typed_needed = req['type']
                            break
                    total_cost = sum(c.get('count', 0) for c in cost)
                    total_have = energy_system.get_total_energy(pkm_id)
                    turns = max(0, total_cost - total_have)
                    turn_num = getattr(state, 'turn_number', 0)
                    self._energy_plans[player_id] = EnergyPlan(
                        target_pokemon_id=pkm_id,
                        target_attack_index=i,
                        energy_type_needed=typed_needed,
                        turns_remaining=turns,
                        priority=score,
                        created_turn=turn_num,
                    )

        # Priority 4: Fallback to active
        if not best_id and ctx.my_active:
            return ctx.my_active

        return best_id

    def _select_recovery_energy_target(self, ctx: TurnContext, state: GameState,
                                       player_id: str,
                                       energy_cards: list[str]) -> Optional[str]:
        """Seed a Bench attacker when the Active is already powered but exposed."""
        if not ctx.opp_can_ko_me or not ctx.my_active or not ctx.my_bench:
            return None

        active_needs = ctx.energy_needs.get(ctx.my_active, {})
        if not active_needs.get('attacks_ready'):
            return None

        energy_system = PokemonEnergySystem(state)
        best_target = None
        best_score = 0.0
        for pkm_id in ctx.my_bench:
            pokemon = state.objects.get(pkm_id)
            if not pokemon or not pokemon.card_def:
                continue

            attached = energy_system.get_attached_energy(pkm_id)
            total_have = energy_system.get_total_energy(pkm_id)
            for energy_id in energy_cards:
                energy_obj = state.objects.get(energy_id)
                if not energy_obj:
                    continue
                energy_type = energy_system._get_energy_type(energy_obj)
                test_energy = dict(attached)
                test_energy[energy_type] = test_energy.get(energy_type, 0) + 1

                for attack in pokemon.card_def.attacks or []:
                    damage = attack.get('damage', 0)
                    cost = attack.get('cost', [])
                    if damage < 50:
                        continue
                    if not self._can_pay_with(test_energy, cost):
                        continue
                    total_cost = sum(req.get('count', 0) for req in cost)
                    score = damage + self._max_hp(pokemon) / 4.0
                    score -= max(0, total_cost - total_have - 1) * 15.0
                    if pokemon.card_def.is_ex:
                        score += 10.0
                    if score > best_score:
                        best_score = score
                        best_target = pkm_id

        return best_target

    def _select_pressure_energy_target(self, ctx: TurnContext, state: GameState,
                                       player_id: str,
                                       energy_cards: list[str]) -> Optional[str]:
        """Prefer attachments that create immediate attack pressure."""
        energy_system = PokemonEnergySystem(state)
        combat_mgr = PokemonCombatManager(state)

        current_active_damage = 0
        if ctx.my_active and ctx.opp_active:
            for attack in combat_mgr.get_available_attacks(ctx.my_active):
                dmg = attack.get('damage', 0)
                if dmg > 0:
                    current_active_damage = max(
                        current_active_damage,
                        combat_mgr.calculate_damage(
                            ctx.my_active, ctx.opp_active, dmg),
                    )

        best_target = None
        best_score = 0.0
        targets = ([ctx.my_active] if ctx.my_active else []) + ctx.my_bench
        for pkm_id in targets:
            pokemon = state.objects.get(pkm_id)
            if not pokemon or not pokemon.card_def:
                continue
            attached = energy_system.get_attached_energy(pkm_id)
            total_have = energy_system.get_total_energy(pkm_id)
            for energy_id in energy_cards:
                energy_obj = state.objects.get(energy_id)
                if not energy_obj:
                    continue
                energy_type = energy_system._get_energy_type(energy_obj)
                test_energy = dict(attached)
                test_energy[energy_type] = test_energy.get(energy_type, 0) + 1

                for index, attack in enumerate(pokemon.card_def.attacks or []):
                    damage = attack.get('damage', 0)
                    if damage <= 0:
                        continue
                    cost = attack.get('cost', [])
                    if energy_system.can_pay_cost(pkm_id, cost):
                        continue
                    if not self._can_pay_with(test_energy, cost):
                        continue

                    final_damage = damage
                    opp_remaining = None
                    if ctx.opp_active:
                        opp = state.objects.get(ctx.opp_active)
                        if opp:
                            final_damage = self._estimate_damage(
                                pokemon, opp, damage, state)
                            opp_remaining = self._remaining_hp(opp)
                    is_ko = bool(opp_remaining is not None and final_damage >= opp_remaining)
                    if final_damage < 50 and not is_ko:
                        continue
                    total_cost = sum(req.get('count', 0) for req in cost)
                    score = final_damage / max(total_cost, 1)

                    if pkm_id == ctx.my_active:
                        score += 80.0
                        if final_damage > current_active_damage:
                            score += (final_damage - current_active_damage) / 2.0
                    elif current_active_damage == 0:
                        score += 35.0
                    else:
                        score += 15.0

                    if is_ko:
                        score += 45.0

                    if total_have > 0:
                        score += total_have * 6.0
                    if pokemon.name in ctx.evolution_map:
                        score += 12.0

                    if score > best_score:
                        best_score = score
                        best_target = pkm_id
                        self._energy_plans[player_id] = EnergyPlan(
                            target_pokemon_id=pkm_id,
                            target_attack_index=index,
                            energy_type_needed=energy_type,
                            turns_remaining=0,
                            priority=score,
                            created_turn=getattr(state, 'turn_number', 0),
                        )

        return best_target

    def _pick_best_energy_for_target(self, target_id: str, energy_cards: list[str],
                                     state: GameState) -> Optional[str]:
        """Pick the best energy card to attach to the target."""
        target = state.objects.get(target_id)
        if not target or not target.card_def:
            return energy_cards[0] if energy_cards else None

        energy_system = PokemonEnergySystem(state)
        attached = energy_system.get_attached_energy(target_id)

        best_ready_energy = None
        best_ready_score = -999.0
        for eid in energy_cards:
            e_obj = state.objects.get(eid)
            if not e_obj:
                continue
            e_type = energy_system._get_energy_type(e_obj)
            test_energy = dict(attached)
            test_energy[e_type] = test_energy.get(e_type, 0) + 1
            for attack in (target.card_def.attacks or []):
                cost = attack.get('cost', [])
                if energy_system.can_pay_cost(target_id, cost):
                    continue
                if not self._can_pay_with(test_energy, cost):
                    continue
                total_cost = sum(req.get('count', 0) for req in cost)
                score = attack.get('damage', 0) / max(total_cost, 1)
                if score > best_ready_score:
                    best_ready_score = score
                    best_ready_energy = eid
        if best_ready_energy:
            return best_ready_energy

        # Find what typed energy is needed
        typed_needs: dict[str, int] = {}
        for attack in (target.card_def.attacks or []):
            for req in attack.get('cost', []):
                etype = req.get('type', 'C')
                count = req.get('count', 0)
                if etype != 'C':
                    have = attached.get(etype, 0)
                    need = max(0, count - have)
                    if need > 0:
                        typed_needs[etype] = max(typed_needs.get(etype, 0), need)

        # Prefer matching typed energy
        for eid in energy_cards:
            e_obj = state.objects.get(eid)
            if e_obj:
                e_type = energy_system._get_energy_type(e_obj)
                if e_type in typed_needs:
                    return eid

        return energy_cards[0] if energy_cards else None

    def _can_pay_with(self, energy_counts: dict[str, int], cost: list[dict]) -> bool:
        """Check if energy_counts can pay the given cost."""
        available = dict(energy_counts)
        for req in cost:
            etype = req.get('type', 'C')
            count = req.get('count', 0)
            if etype == 'C':
                continue
            if available.get(etype, 0) < count:
                return False
            available[etype] -= count
        colorless_needed = sum(
            r.get('count', 0) for r in cost if r.get('type', 'C') == 'C')
        return sum(available.values()) >= colorless_needed

    def _is_energy_plan_valid(self, plan: EnergyPlan, state: GameState) -> bool:
        """Check if an energy plan is still valid."""
        target = state.objects.get(plan.target_pokemon_id)
        if not target:
            return False
        if target.zone not in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
            return False
        if not target.card_def:
            return False
        attacks = target.card_def.attacks or []
        if plan.target_attack_index >= len(attacks):
            return False
        energy_system = PokemonEnergySystem(state)
        cost = attacks[plan.target_attack_index].get('cost', [])
        if energy_system.can_pay_cost(target.id, cost):
            return False  # Plan completed
        return True

    def _update_energy_plan(self, player_id: str, state: GameState):
        """Update energy plan for next turn (invalidate if needed)."""
        plan = self._energy_plans.get(player_id)
        if plan and not self._is_energy_plan_valid(plan, state):
            del self._energy_plans[player_id]

    # ── 6. Items ─────────────────────────────────────────────────

    def _do_play_items(self, player_id: str, state: GameState,
                       turn_mgr, setup_only: bool = False) -> list[Event]:
        """Play beneficial Item cards (no per-turn limit)."""
        events: list[Event] = []
        hand = self._get_hand(state, player_id)

        items = []
        for card_id in hand:
            obj = state.objects.get(card_id)
            if not obj:
                continue
            types = obj.characteristics.types if obj.characteristics else set()
            # Gap-closure: Pokemon Tools (POKEMON_TOOL) are played through
            # the same _play_trainer(..., 'item') path as Items, but they
            # don't carry CardType.ITEM. Without this check, Tools never
            # made the candidate list and never got played by the heuristic
            # AI. _play_trainer's is_tool branch handles attachment.
            if CardType.ITEM in types or CardType.POKEMON_TOOL in types:
                if setup_only and not self._is_setup_item(obj):
                    continue
                score = self._score_trainer(obj, state, player_id)
                items.append((card_id, score))

        if not items:
            return events

        settings = self._get_settings(player_id)
        if settings['random_factor'] > 0:
            for i in range(len(items)):
                cid, sc = items[i]
                items[i] = (cid, sc + random.uniform(0, settings['random_factor'] * 20))

        items.sort(key=lambda x: x[1], reverse=True)

        # Play all items with positive score
        for card_id, score in items:
            if score <= 0:
                break
            # Mistake chance: skip some items
            if random.random() < settings['mistake_chance']:
                continue
            events.extend(apply_pokemon_action(
                state._game, player_id, {"action_type": "PKM_PLAY_ITEM", "card_id": card_id})[2])

        return events

    def _is_setup_item(self, card: 'GameObject') -> bool:
        if not card.card_def:
            return False
        name = card.card_def.name
        text = (card.card_def.text or '').lower()
        if name in {"Nest Ball", "Rare Candy"}:
            return True
        return (
            'search your deck' in text
            and ('energy' in text or 'pokemon' in text or 'attach' in text)
        )

    # ── 7. Retreat ───────────────────────────────────────────────

    def _do_retreat(self, player_id: str, state: GameState,
                    turn_mgr) -> list[Event]:
        """Retreat the active Pokemon if a better attacker is on the bench."""
        player = state.players.get(player_id)
        if not player or player.retreated_this_turn:
            return []

        active_id = self._get_active(state, player_id)
        if not active_id:
            return []

        active = state.objects.get(active_id)
        if not active:
            return []

        # Check status: can we retreat?
        ok, _ = can_retreat(active_id, state)
        if not ok:
            return []

        settings = self._get_settings(player_id)

        # Easy difficulty: never retreats proactively
        if (not settings.get('use_retreat_analysis') and
                not settings.get('use_board_eval') and
                not settings.get('use_smart_retreat')):
            return []

        # Check retreat cost feasibility
        retreat_cost = 0
        if active.card_def:
            retreat_cost = active.card_def.retreat_cost or 0

        if retreat_cost > 0:
            energy_system = PokemonEnergySystem(state)
            cost = [{'type': 'C', 'count': retreat_cost}]
            if not energy_system.can_pay_cost(active_id, cost):
                return []

        # Context-aware retreat analysis (medium+)
        if settings.get('use_retreat_analysis') and self._current_context:
            ctx = self._current_context
            urgency = ctx.retreat_urgency

            replacement_id, replacement_score = self._find_best_replacement(
                ctx, state, player_id)
            if not replacement_id:
                return []

            if settings.get('use_attack_pressure') and urgency < 50:
                combat_mgr = PokemonCombatManager(state)
                active_best = max(
                    (attack.get('damage', 0)
                     for attack in combat_mgr.get_available_attacks(active_id)),
                    default=0,
                )
                replacement_best = max(
                    (attack.get('damage', 0)
                     for attack in combat_mgr.get_available_attacks(replacement_id)),
                    default=0,
                )
                if active_best >= 50:
                    return []
                if replacement_best < 50 and replacement_best <= active_best + 20:
                    return []

            active_score = self._score_attacker(active, state, player_id)

            # Dynamic threshold by game phase
            phase_threshold = {'early': 20, 'mid': 12, 'late': 8}.get(
                ctx.game_phase, 15)
            energy_penalty = retreat_cost * 8
            if ctx.has_switch_in_hand:
                energy_penalty = 0  # Switch waives the energy cost

            # Urgency >= 50 forces retreat regardless
            if (urgency >= 50 or
                    replacement_score > active_score + phase_threshold + energy_penalty - urgency):
                return apply_pokemon_action(state._game, player_id, with_a_discard_named(
                    state._game, player_id, {"action_type": "PKM_RETREAT", "bench_pokemon_id": replacement_id}))[2]
            return []

        # Fallback: original retreat logic
        active_score = self._score_attacker(active, state, player_id)

        bench = self._get_bench(state, player_id)
        best_bench_id = None
        best_bench_score = -999.0

        for bench_id in bench:
            bench_pkm = state.objects.get(bench_id)
            if not bench_pkm:
                continue
            bench_score = self._score_attacker(bench_pkm, state, player_id)
            if bench_score > best_bench_score:
                best_bench_score = bench_score
                best_bench_id = bench_id

        if not best_bench_id:
            return []

        energy_penalty = retreat_cost * 5.0
        threshold = 15.0 + energy_penalty
        forced = False

        can_atk, _ = can_attack(active_id, state)
        if not can_atk:
            forced = True

        if not forced:
            combat_mgr = PokemonCombatManager(state)
            available_attacks = combat_mgr.get_available_attacks(active_id)
            if not available_attacks:
                bench_pkm = state.objects.get(best_bench_id)
                if bench_pkm:
                    bench_attacks = combat_mgr.get_available_attacks(best_bench_id)
                    if bench_attacks:
                        forced = True

        if not forced and settings.get('use_ko_math'):
            remaining = self._remaining_hp(active)
            max_hp = self._max_hp(active)
            if max_hp > 0 and remaining <= max_hp * 0.2:
                if active.card_def and active.card_def.is_ex:
                    forced = True
                elif remaining <= 30:
                    forced = True

        if forced or best_bench_score > active_score + threshold:
            return apply_pokemon_action(state._game, player_id, with_a_discard_named(
                state._game, player_id, {"action_type": "PKM_RETREAT", "bench_pokemon_id": best_bench_id}))[2]

        return []

    def _find_best_replacement(self, ctx: TurnContext, state: GameState,
                               player_id: str) -> tuple[Optional[str], float]:
        """Find best bench Pokemon to replace the active. Returns (id, score)."""
        settings = self._get_settings(player_id)
        best_id = None
        best_score = -999.0

        for pkm_id in ctx.my_bench:
            pkm = state.objects.get(pkm_id)
            if not pkm:
                continue
            score = self._score_attacker(pkm, state, player_id)

            # Sacrifice strategy: when behind >= 2 prizes, boost non-EX with
            # no energy as expendable stall candidates
            if (settings.get('use_prize_strategy') and ctx.prize_gap <= -2
                    and pkm.card_def and not pkm.card_def.is_ex):
                energy_count = len(pkm.state.attached_energy)
                if energy_count == 0:
                    score += 15.0

            if score > best_score:
                best_score = score
                best_id = pkm_id

        return best_id, best_score

    # ── 8. Attack ────────────────────────────────────────────────

    async def _do_attack(self, player_id: str, state: GameState,
                         game) -> list[Event]:
        """Choose and execute the best attack with the active Pokemon."""
        active_id = self._get_active(state, player_id)
        if not active_id:
            return []

        active = state.objects.get(active_id)
        if not active:
            return []

        # Check status conditions
        ok, _ = can_attack(active_id, state)
        if not ok:
            return []

        # Get available attacks
        combat_mgr = PokemonCombatManager(state)
        available_attacks = combat_mgr.get_available_attacks(active_id)
        if not available_attacks:
            return []

        # Score each attack
        settings = self._get_settings(player_id)
        scored_attacks = []

        for attack in available_attacks:
            score = self._score_attack(active, attack, state, player_id)
            scored_attacks.append((attack, score))

        if not scored_attacks:
            return []

        # Apply noise
        if settings['random_factor'] > 0:
            for i in range(len(scored_attacks)):
                atk, sc = scored_attacks[i]
                scored_attacks[i] = (atk, sc + random.uniform(0, settings['random_factor'] * 30))

        scored_attacks.sort(key=lambda x: x[1], reverse=True)

        if settings.get('use_resource_conservation') and scored_attacks[0][1] <= -25:
            return []

        # Mistake chance
        if len(scored_attacks) >= 2 and random.random() < settings['mistake_chance']:
            chosen = random.choice(scored_attacks[1:])[0]
        else:
            chosen = scored_attacks[0][0]

        attack_index = chosen.get('_index', 0)

        return apply_pokemon_action(game, player_id, with_a_discard_named(
            game, player_id, {"action_type": "PKM_ATTACK", "attack_index": attack_index, "targets": []}))[2]

    # ── Promote Active (after KO) ───────────────────────────────

    def choose_promote(self, player_id: str, state: GameState) -> Optional[str]:
        """
        Choose which bench Pokemon to promote to active after a KO.

        Called by the turn manager when the active spot is empty.
        Returns the bench Pokemon ID to promote, or None.
        """
        bench = self._get_bench(state, player_id)
        if not bench:
            return None

        if len(bench) == 1:
            return bench[0]

        settings = self._get_settings(player_id)

        # Easy: random choice
        if settings.get('random_factor', 0) >= 0.3:
            return random.choice(bench)

        # Build quick context for prize-aware promotion
        ctx = None
        if settings.get('use_context'):
            ctx = self._build_turn_context(player_id, state)

        # Score each bench Pokemon as a potential active
        scored = []
        for pkm_id in bench:
            pkm = state.objects.get(pkm_id)
            if not pkm:
                continue
            score = self._score_attacker(pkm, state, player_id)

            # Prize-aware: prefer non-EX when close to losing
            if (settings.get('use_prize_strategy') and ctx
                    and ctx.prize_gap <= -2
                    and pkm.card_def and pkm.card_def.is_ex):
                if pkm.card_def.prize_count >= ctx.opp_prizes_remaining:
                    score -= 80.0
                else:
                    score -= 20.0

            scored.append((pkm_id, score))

        if not scored:
            return bench[0]

        scored.sort(key=lambda x: x[1], reverse=True)
        return scored[0][0]
