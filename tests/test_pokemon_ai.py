"""Pokemon heuristic bot: the decisions it makes in play.

Each test drives a scorer or chooser that take_turn, choose_promote or a
card's target pick calls during a game: where Energy goes, how Trainers rank,
when to retreat and to whom, lethal and anti-lethal, and which attack to use.
"""

import copy

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.ai.pokemon.context import EnergyPlan
from src.ai.pokemon.trainers import TRAINER_SCORERS
from src.engine.game import Game, make_basic_energy, make_pokemon, make_trainer_item
from src.engine.pokemon_status import apply_status
from src.engine.types import PokemonType, ZoneType


# =============================================================================
# Helpers
# =============================================================================

def make_ai_test_game(difficulty='hard'):
    game = Game(mode='pokemon')
    p1 = game.add_player('AI')
    p2 = game.add_player('Opponent')
    return game, p1, p2, PokemonAIAdapter(difficulty=difficulty)


def place_pokemon(game, player_id, name, hp, ptype, zone_type,
                  attacks=None, is_ex=False, weakness_type=None, retreat_cost=0,
                  prize_count=None):
    card_def = make_pokemon(
        name=name, hp=hp, pokemon_type=ptype, evolution_stage="Basic",
        attacks=attacks or [{"name": "Tackle", "cost": [{"type": "C", "count": 1}],
                             "damage": 20, "text": ""}],
        weakness_type=weakness_type, retreat_cost=retreat_cost,
        is_ex=is_ex, prize_count=prize_count or (2 if is_ex else 1),
    )
    return game.create_object(name, player_id, zone_type,
                              copy.deepcopy(card_def.characteristics), card_def)


ENERGY_NAMES = {'R': 'Fire', 'W': 'Water', 'G': 'Grass', 'L': 'Lightning',
                'P': 'Psychic', 'F': 'Fighting', 'D': 'Darkness', 'M': 'Metal'}


def _energy_def(energy_type):
    return make_basic_energy(f"{ENERGY_NAMES[energy_type]} Energy", energy_type)


def place_energy(game, player_id, energy_type, zone_type):
    card_def = _energy_def(energy_type)
    return game.create_object(card_def.name, player_id, zone_type,
                              copy.deepcopy(card_def.characteristics), card_def)


def attach_energy_to(game, pokemon_obj, energy_type):
    """Attach an Energy straight to ``pokemon_obj`` (no once-per-turn limit)."""
    card_def = _energy_def(energy_type)
    obj = game.create_object(card_def.name, pokemon_obj.owner, ZoneType.ACTIVE_SPOT,
                             copy.deepcopy(card_def.characteristics), card_def)
    obj.zone = pokemon_obj.zone
    pokemon_obj.state.attached_energy.append(obj.id)
    return obj


def set_prizes(game, player_id, count):
    game.state.players[player_id].prizes_remaining = count


# =============================================================================
# Energy
# =============================================================================

def test_energy_goes_to_the_active_one_short_of_attacking():
    game, p1, p2, ai = make_ai_test_game()
    active = place_pokemon(game, p1.id, "Charmeleon", 90, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT,
                           attacks=[{"name": "Flamethrower", "cost": [{"type": "R", "count": 2}],
                                     "damage": 70, "text": ""}])
    attach_energy_to(game, active, 'R')  # has 1 R, needs 2
    place_pokemon(game, p1.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.BENCH)
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    fire_e = place_energy(game, p1.id, 'R', ZoneType.HAND)

    ctx = ai._build_turn_context(p1.id, game.state)
    ai._current_context = ctx
    assert ai._select_energy_target(ctx, game.state, p1.id, [fire_e.id]) == active.id


def test_energy_type_matches_the_target():
    game, p1, p2, ai = make_ai_test_game()
    fire_pkm = place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value,
                             ZoneType.ACTIVE_SPOT,
                             attacks=[{"name": "Ember", "cost": [{"type": "R", "count": 1}],
                                       "damage": 30, "text": ""}])
    place_pokemon(game, p1.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.BENCH,
                  attacks=[{"name": "Water Gun", "cost": [{"type": "W", "count": 1}],
                            "damage": 20, "text": ""}])
    place_pokemon(game, p2.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.ACTIVE_SPOT)
    fire_e = place_energy(game, p1.id, 'R', ZoneType.HAND)

    assert ai._pick_best_energy_for_target(fire_pkm.id, [fire_e.id], game.state) == fire_e.id


def test_energy_plan_ends_when_its_target_is_knocked_out():
    game, p1, _p2, ai = make_ai_test_game()
    pkm = place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value,
                        ZoneType.ACTIVE_SPOT)
    plan = EnergyPlan(target_pokemon_id=pkm.id, target_attack_index=0,
                      energy_type_needed='R', turns_remaining=2, priority=50.0,
                      created_turn=1)
    assert ai._is_energy_plan_valid(plan, game.state)
    pkm.zone = ZoneType.GRAVEYARD
    assert not ai._is_energy_plan_valid(plan, game.state)


def test_a_powered_up_pokemon_is_a_worse_energy_investment():
    game, p1, p2, ai = make_ai_test_game()
    loaded = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT,
                           attacks=[{"name": "Fire Spin",
                                     "cost": [{"type": "R", "count": 2}, {"type": "C", "count": 1}],
                                     "damage": 100, "text": ""}])
    for _ in range(3):
        attach_energy_to(game, loaded, 'R')  # already pays Fire Spin
    needy = place_pokemon(game, p1.id, "Charmeleon", 90, PokemonType.FIRE.value, ZoneType.BENCH,
                          attacks=[{"name": "Flame", "cost": [{"type": "R", "count": 1}],
                                    "damage": 40, "text": ""}])
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    set_prizes(game, p1.id, 6)
    set_prizes(game, p2.id, 6)

    ctx = ai._build_turn_context(p1.id, game.state)
    ai._current_context = ctx
    score_loaded = ai._score_investment_target(loaded, loaded.card_def.attacks[0], 0, ctx, game.state)
    score_needy = ai._score_investment_target(needy, needy.card_def.attacks[0], 0, ctx, game.state)
    assert score_needy > score_loaded


def test_a_partly_powered_pokemon_beats_a_fresh_one():
    game, p1, p2, ai = make_ai_test_game()
    invested = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value, ZoneType.BENCH,
                             attacks=[{"name": "Fire Blast", "cost": [{"type": "R", "count": 3}],
                                       "damage": 120, "text": ""}])
    attach_energy_to(game, invested, 'R')
    attach_energy_to(game, invested, 'R')  # 2 of 3
    fresh = place_pokemon(game, p1.id, "Arcanine", 130, PokemonType.FIRE.value, ZoneType.BENCH,
                          attacks=[{"name": "Flamethrower", "cost": [{"type": "R", "count": 3}],
                                    "damage": 110, "text": ""}])
    place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value, ZoneType.ACTIVE_SPOT)
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)

    ctx = ai._build_turn_context(p1.id, game.state)
    score_invested = ai._score_investment_target(
        invested, invested.card_def.attacks[0], 0, ctx, game.state)
    score_fresh = ai._score_investment_target(fresh, fresh.card_def.attacks[0], 0, ctx, game.state)
    assert score_invested > score_fresh


# =============================================================================
# Trainers. Each named scorer is for a card in the served Fire and Water decks;
# the text fallback scores every Trainer on easy.
# =============================================================================

def _two_actives(difficulty='hard'):
    game, p1, p2, ai = make_ai_test_game(difficulty)
    active = place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT)
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    return game, p1, p2, ai, active


def _trainer_score(ai, game, player_id, name):
    ctx = ai._build_turn_context(player_id, game.state)
    return TRAINER_SCORERS[name](ctx, game.state, player_id)


def test_potion_scores_higher_on_a_damaged_pokemon():
    game, p1, _p2, ai, active = _two_actives()
    active.state.damage_counters = 5
    score_damaged = _trainer_score(ai, game, p1.id, "Potion")
    active.state.damage_counters = 0
    score_full = _trainer_score(ai, game, p1.id, "Potion")
    assert score_damaged > score_full


def test_nest_ball_scores_higher_with_an_empty_bench():
    game, p1, _p2, ai, _active = _two_actives()
    score_empty = _trainer_score(ai, game, p1.id, "Nest Ball")
    for i in range(4):
        place_pokemon(game, p1.id, f"Bench{i}", 60, PokemonType.FIRE.value, ZoneType.BENCH)
    score_full = _trainer_score(ai, game, p1.id, "Nest Ball")
    assert score_empty > score_full


def test_boss_orders_scores_negative_with_no_opposing_bench():
    game, p1, _p2, ai, _active = _two_actives()
    assert _trainer_score(ai, game, p1.id, "Boss's Orders") < 0


def test_switch_scores_much_higher_when_the_active_is_paralyzed():
    game, p1, _p2, ai, active = _two_actives()
    place_pokemon(game, p1.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.BENCH)
    apply_status(active.id, 'paralyzed', game.state)
    score_paralyzed = _trainer_score(ai, game, p1.id, "Switch")
    active.state.status_conditions.clear()
    score_normal = _trainer_score(ai, game, p1.id, "Switch")
    assert score_paralyzed > score_normal + 30


def test_professors_research_scores_higher_with_a_small_hand():
    game, p1, _p2, ai, _active = _two_actives()
    score_small = _trainer_score(ai, game, p1.id, "Professor's Research")
    for _ in range(7):
        place_energy(game, p1.id, 'R', ZoneType.HAND)
    score_large = _trainer_score(ai, game, p1.id, "Professor's Research")
    assert score_small > score_large


def test_super_rod_scores_higher_late_in_the_game():
    game, p1, _p2, ai, _active = _two_actives()
    for i in range(3):
        place_pokemon(game, p1.id, f"Fallen{i}", 60, PokemonType.FIRE.value, ZoneType.GRAVEYARD)
    set_prizes(game, p1.id, 1)
    score_late = _trainer_score(ai, game, p1.id, "Super Rod")
    set_prizes(game, p1.id, 6)
    score_early = _trainer_score(ai, game, p1.id, "Super Rod")
    assert score_late > score_early


def test_a_trainer_without_a_scorer_is_scored_from_its_text():
    game, p1, _p2, ai, _active = _two_actives()
    card_def = make_trainer_item(name="Custom Card", text="Draw 3 cards")
    unknown = game.create_object(card_def.name, p1.id, ZoneType.HAND,
                                 copy.deepcopy(card_def.characteristics), card_def)
    ai._current_context = ai._build_turn_context(p1.id, game.state)
    assert ai._score_trainer(unknown, game.state, p1.id) > 0


# =============================================================================
# Retreat
# =============================================================================

def test_retreat_urgency_is_high_when_the_opponent_can_knock_out_the_active():
    game, p1, p2, ai = make_ai_test_game()
    active = place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT, retreat_cost=1)
    active.state.damage_counters = 4  # 30 HP left
    place_pokemon(game, p1.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.BENCH)
    opp = place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT,
                        attacks=[{"name": "Water Gun", "cost": [{"type": "W", "count": 1}],
                                  "damage": 40, "text": ""}],
                        weakness_type=PokemonType.LIGHTNING.value)
    attach_energy_to(game, opp, 'W')
    assert ai._build_turn_context(p1.id, game.state).retreat_urgency >= 35


def test_retreat_urgency_is_very_high_when_the_active_is_paralyzed():
    game, p1, p2, ai = make_ai_test_game()
    active = place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT)
    place_pokemon(game, p1.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.BENCH)
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    apply_status(active.id, 'paralyzed', game.state)
    # Paralyzed adds 45 and cannot-attack adds 40.
    assert ai._build_turn_context(p1.id, game.state).retreat_urgency >= 80


def test_retreat_urgency_is_low_for_a_healthy_attacker():
    game, p1, p2, ai = make_ai_test_game()
    active = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT,
                           attacks=[{"name": "Slash", "cost": [{"type": "C", "count": 1}],
                                     "damage": 30, "text": ""}])
    attach_energy_to(game, active, 'R')
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT,
                  attacks=[{"name": "Water Gun", "cost": [{"type": "W", "count": 1}],
                            "damage": 20, "text": ""}])
    assert ai._build_turn_context(p1.id, game.state).retreat_urgency < 20


def test_retreat_urgency_is_high_for_an_ex_about_to_be_knocked_out():
    game, p1, p2, ai = make_ai_test_game()
    active_ex = place_pokemon(game, p1.id, "Charizard ex", 180, PokemonType.FIRE.value,
                              ZoneType.ACTIVE_SPOT, is_ex=True, retreat_cost=2)
    active_ex.state.damage_counters = 16  # 20 HP left
    place_pokemon(game, p1.id, "Charmander", 70, PokemonType.FIRE.value, ZoneType.BENCH)
    opp = place_pokemon(game, p2.id, "Blastoise", 150, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT,
                        attacks=[{"name": "Hydro Pump", "cost": [{"type": "W", "count": 2}],
                                  "damage": 80, "text": ""}],
                        weakness_type=PokemonType.GRASS.value)
    attach_energy_to(game, opp, 'W')
    attach_energy_to(game, opp, 'W')
    assert ai._build_turn_context(p1.id, game.state).retreat_urgency >= 50


def test_retreat_sends_in_the_expendable_pokemon_when_behind_on_prizes():
    game, p1, p2, ai = make_ai_test_game()
    place_pokemon(game, p1.id, "Charizard ex", 180, PokemonType.FIRE.value,
                  ZoneType.ACTIVE_SPOT, is_ex=True)
    expendable = place_pokemon(game, p1.id, "Magikarp", 30, PokemonType.WATER.value, ZoneType.BENCH)
    place_pokemon(game, p2.id, "Mewtwo", 120, PokemonType.PSYCHIC.value, ZoneType.ACTIVE_SPOT)
    set_prizes(game, p1.id, 5)
    set_prizes(game, p2.id, 2)  # behind by 3

    ctx = ai._build_turn_context(p1.id, game.state)
    ai._current_context = ctx
    replacement_id, _score = ai._find_best_replacement(ctx, game.state, p1.id)
    assert replacement_id == expendable.id


# =============================================================================
# Prizes and lethal
# =============================================================================

def _charizard_vs_pikachu(attack):
    game, p1, p2, ai = make_ai_test_game()
    active = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT, attacks=[attack])
    attach_energy_to(game, active, 'R')
    place_pokemon(game, p2.id, "Pikachu", 60, PokemonType.LIGHTNING.value, ZoneType.ACTIVE_SPOT)
    return game, p1, ai, active


SLASH_60 = {"name": "Slash", "cost": [{"type": "C", "count": 1}], "damage": 60, "text": ""}
FIRE_SPIN_100 = {"name": "Fire Spin", "cost": [{"type": "R", "count": 1}], "damage": 100, "text": ""}


def test_a_game_winning_knockout_scores_far_higher():
    game, p1, ai, active = _charizard_vs_pikachu(SLASH_60)
    set_prizes(game, p1.id, 1)
    score_winning = ai._score_attack(active, active.card_def.attacks[0], game.state, p1.id)
    set_prizes(game, p1.id, 6)
    score_normal = ai._score_attack(active, active.card_def.attacks[0], game.state, p1.id)
    assert score_winning > score_normal + 50


def test_lethal_is_found_when_one_knockout_takes_the_last_prize():
    game, p1, ai, _active = _charizard_vs_pikachu(FIRE_SPIN_100)
    set_prizes(game, p1.id, 1)
    lethal = ai._check_lethal(ai._build_turn_context(p1.id, game.state), game.state, p1.id)
    assert lethal is not None and lethal['path'] == 1


def test_no_lethal_when_one_knockout_does_not_win():
    game, p1, ai, _active = _charizard_vs_pikachu(FIRE_SPIN_100)
    set_prizes(game, p1.id, 3)  # a KO takes 1
    assert ai._check_lethal(ai._build_turn_context(p1.id, game.state), game.state, p1.id) is None


def test_ultra_sees_the_opponent_one_knockout_from_winning():
    game, p1, p2, ai = make_ai_test_game('ultra')
    active = place_pokemon(game, p1.id, "Charizard ex", 180, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT, is_ex=True, prize_count=2)
    active.state.damage_counters = 10  # 80 HP left
    opp = place_pokemon(game, p2.id, "Blastoise", 150, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT,
                        attacks=[{"name": "Hydro Pump", "cost": [{"type": "W", "count": 2}],
                                  "damage": 160, "text": ""}],
                        weakness_type=PokemonType.GRASS.value)
    attach_energy_to(game, opp, 'W')
    attach_energy_to(game, opp, 'W')
    set_prizes(game, p2.id, 2)  # our ex gives 2

    ctx = ai._build_turn_context(p1.id, game.state)
    assert ai._opponent_near_lethal(ctx, game.state, p1.id) is True


# =============================================================================
# Attack and promotion
# =============================================================================

def test_hard_prefers_the_attack_that_knocks_out():
    game, p1, p2, ai = make_ai_test_game('hard')
    active = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value,
                           ZoneType.ACTIVE_SPOT,
                           attacks=[
                               {"name": "Slash", "cost": [{"type": "C", "count": 1}],
                                "damage": 50, "text": ""},
                               {"name": "Scratch", "cost": [{"type": "C", "count": 1}],
                                "damage": 40, "text": ""},
                           ])
    attach_energy_to(game, active, 'R')
    place_pokemon(game, p2.id, "Pikachu", 50, PokemonType.LIGHTNING.value, ZoneType.ACTIVE_SPOT)

    score_ko = ai._score_attack(active, active.card_def.attacks[0], game.state, p1.id)
    score_no_ko = ai._score_attack(active, active.card_def.attacks[1], game.state, p1.id)
    assert score_ko > score_no_ko + 30


def test_promote_picks_the_strongest_bench_pokemon():
    game, p1, p2, ai = make_ai_test_game('hard')
    place_pokemon(game, p2.id, "Squirtle", 70, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    place_pokemon(game, p1.id, "Magikarp", 30, PokemonType.WATER.value, ZoneType.BENCH)
    strong = place_pokemon(game, p1.id, "Charizard", 150, PokemonType.FIRE.value, ZoneType.BENCH,
                           attacks=[{"name": "Fire Spin", "cost": [{"type": "R", "count": 1}],
                                     "damage": 100, "text": ""}])
    attach_energy_to(game, strong, 'R')
    assert ai.choose_promote(p1.id, game.state) == strong.id


def test_promote_avoids_an_ex_when_behind_on_prizes():
    game, p1, p2, ai = make_ai_test_game('hard')
    # 200 HP so neither bench Pokemon can KO it and KO math stays out of it.
    place_pokemon(game, p2.id, "Blastoise", 200, PokemonType.WATER.value, ZoneType.ACTIVE_SPOT)
    ex_bench = place_pokemon(game, p1.id, "Mewtwo ex", 100, PokemonType.PSYCHIC.value,
                             ZoneType.BENCH, is_ex=True,
                             attacks=[{"name": "Psystrike", "cost": [{"type": "P", "count": 1}],
                                       "damage": 40, "text": ""}])
    attach_energy_to(game, ex_bench, 'P')
    normal_bench = place_pokemon(game, p1.id, "Pikachu", 90, PokemonType.LIGHTNING.value,
                                 ZoneType.BENCH,
                                 attacks=[{"name": "Thunder", "cost": [{"type": "L", "count": 1}],
                                           "damage": 40, "text": ""}])
    attach_energy_to(game, normal_bench, 'L')
    set_prizes(game, p1.id, 5)
    set_prizes(game, p2.id, 2)  # behind by 3
    assert ai.choose_promote(p1.id, game.state) == normal_bench.id
