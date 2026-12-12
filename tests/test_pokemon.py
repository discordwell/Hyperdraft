"""Pokemon TCG engine rules.

Types, Energy, combat, the five status conditions, turn limits, evolution,
zones, game setup, and the PendingChoice target picks of the starter and BRV
cards (a human gets the choice; the bot's pick is recorded as heuristic_pick).
"""

import copy

from src.cards.pokemon.beyond.ravnica.azorius import (
    ISPERIA_SUPREME_JUDGE_EX,
    _supreme_judgment_effect,
)
from src.cards.pokemon.beyond.ravnica.boros import (
    SKYKNIGHT_VANGUARD,
    _skyknight_vanguard_effect,
)
from src.cards.pokemon.beyond.ravnica.gruul import (
    BURNING_TREE_EMISSARY,
    _cascade_attach_effect,
)
from src.cards.pokemon.beyond.ravnica.selesnya import (
    EMMARA_SOUL_OF_THE_ACCORD,
    SELESNYA_CLUESTONE,
    _selesnya_cluestone_effect,
    _soul_of_the_accord_effect,
    _vitu_ghazi_effect,
)
from src.cards.pokemon.beyond.ravnica.simic import (
    CYTOPLAST_MANIPULATOR,
    PLAXCASTER_FROGLING,
    TRYGON_PREDATOR,
    _cytoplast_manipulator_effect,
    _plaxcaster_frogling_effect,
    _reef_sunder_effect,
)
from src.cards.pokemon.sv_starter import (
    _boss_orders_effect,
    _potion_effect,
    _switch_effect,
    make_fire_deck,
    make_water_deck,
)
from src.engine.game import Game, make_basic_energy, make_pokemon
from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.pokemon_status import (
    apply_status,
    can_attack,
    can_retreat,
    remove_all_status,
)
from src.engine.pokemon_turn import PokemonTurnManager
from src.engine.types import (
    CardDefinition,
    CardType,
    Event,
    EventType,
    PokemonType,
    ZoneType,
)


# =============================================================================
# Helpers
# =============================================================================

def _place(game, player_id, card_def, zone):
    """Create ``card_def`` for ``player_id`` in ``zone`` (create_object files it)."""
    return game.create_object(
        card_def.name, player_id, zone,
        copy.deepcopy(card_def.characteristics), card_def,
    )


CHARMANDER = make_pokemon(
    name="Charmander", hp=70, pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[{"name": "Ember", "cost": [{"type": "R", "count": 1}], "damage": 30, "text": ""}],
    weakness_type=PokemonType.WATER.value, retreat_cost=1,
)
SQUIRTLE = make_pokemon(
    name="Squirtle", hp=70, pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[{"name": "Water Gun", "cost": [{"type": "W", "count": 1}], "damage": 20, "text": ""}],
    weakness_type=PokemonType.LIGHTNING.value, retreat_cost=1,
)
FIRE_ENERGY = make_basic_energy("Fire Energy", PokemonType.FIRE.value)
GRASS_ENERGY = make_basic_energy("Grass Energy", PokemonType.GRASS.value)


def make_test_game():
    """Two players: Charmander Active for Alice, Squirtle Active for Bob."""
    game = Game(mode="pokemon")
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    p1_active = _place(game, p1.id, CHARMANDER, ZoneType.ACTIVE_SPOT)
    p2_active = _place(game, p2.id, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    return game, p1, p2, p1_active, p2_active


def _make_basic_pokemon(name, hp, ptype, evolution_stage="Basic"):
    return make_pokemon(
        name=name, hp=hp, pokemon_type=ptype,
        evolution_stage=evolution_stage,
        attacks=[{"name": "Stub", "cost": [{"type": "C", "count": 1}],
                  "damage": 10, "text": ""}],
        weakness_type=PokemonType.PSYCHIC.value, retreat_cost=1,
    )


STARTER_ACTIVE = _make_basic_pokemon("StarterActive", 60, PokemonType.FIRE.value)


def _two_actives():
    """Two players, each with a 60 HP StarterActive in the Active Spot."""
    game = Game(mode="pokemon")
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    p1_active = _place(game, p1.id, STARTER_ACTIVE, ZoneType.ACTIVE_SPOT)
    _place(game, p2.id, STARTER_ACTIVE, ZoneType.ACTIVE_SPOT)
    return game, p1, p2, p1_active


def _make_game_p1_active(active_def):
    """Two players: ``active_def`` Active for p1, a 70 HP Water Basic for p2."""
    game = Game(mode="pokemon")
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    active = _place(game, p1.id, active_def, ZoneType.ACTIVE_SPOT)
    opp_def = _make_basic_pokemon("OppActive", 70, PokemonType.WATER.value)
    opp_active = _place(game, p2.id, opp_def, ZoneType.ACTIVE_SPOT)
    return game, p1, p2, active, opp_active


def _bench_pokemon(game, player_id, name, hp, ptype, damage=0):
    obj = _place(game, player_id, _make_basic_pokemon(name, hp, ptype), ZoneType.BENCH)
    obj.state.damage_counters = damage
    return obj


def _played(player_id):
    return Event(type=EventType.PKM_PLAY_ITEM, payload={'player': player_id})


def _options(pc):
    return {o["id"] for o in pc.options}


def _heuristic_pick(pc):
    return (pc.callback_data or {}).get("heuristic_pick")


def _handler(pc):
    handler = (pc.callback_data or {}).get("handler")
    assert handler is not None, "the choice carries no handler"
    return handler


def _active_id(game, player_id):
    return game.state.zones[f"active_spot_{player_id}"].objects[0]


# =============================================================================
# Types
# =============================================================================

def test_pokemon_types_zones_and_events_exist():
    assert len(list(PokemonType)) == 10
    for name in ("POKEMON", "ENERGY", "TRAINER"):
        assert hasattr(CardType, name)
    for name in ("ACTIVE_SPOT", "BENCH", "PRIZE_CARDS"):
        assert hasattr(ZoneType, name)
    for name in ("PKM_ATTACH_ENERGY", "PKM_KNOCKOUT"):
        assert hasattr(EventType, name)


def test_make_pokemon_builds_a_card_definition():
    card = make_pokemon(
        name="Charmander", hp=70, pokemon_type=PokemonType.FIRE.value,
        evolution_stage="Basic", attacks=[{"name": "Ember", "cost": [], "damage": 30, "text": ""}],
        weakness_type=PokemonType.WATER.value, retreat_cost=1,
    )
    assert isinstance(card, CardDefinition)
    assert card.hp == 70
    assert card.pokemon_type == PokemonType.FIRE.value
    assert card.weakness_type == PokemonType.WATER.value
    assert len(card.attacks) == 1


# =============================================================================
# Energy
# =============================================================================

def test_one_energy_attachment_per_turn():
    game, p1, _p2, p1_active, _ = make_test_game()
    energy_sys = PokemonEnergySystem(game.state)
    e1 = _place(game, p1.id, FIRE_ENERGY, ZoneType.HAND)

    assert energy_sys.can_attach_energy(p1.id)
    events = energy_sys.attach_energy(p1.id, e1.id, p1_active.id)
    assert len(events) > 0
    assert e1.id in p1_active.state.attached_energy
    assert not energy_sys.can_attach_energy(p1.id)

    energy_sys.on_turn_start(p1.id)
    assert energy_sys.can_attach_energy(p1.id)


def test_attached_energy_pays_costs():
    game, p1, _p2, p1_active, _ = make_test_game()
    energy_sys = PokemonEnergySystem(game.state)
    e1 = _place(game, p1.id, FIRE_ENERGY, ZoneType.HAND)
    energy_sys.attach_energy(p1.id, e1.id, p1_active.id)

    assert energy_sys.get_attached_energy(p1_active.id).get(PokemonType.FIRE.value, 0) == 1
    assert energy_sys.can_pay_cost(p1_active.id, [{"type": "R", "count": 1}])
    assert not energy_sys.can_pay_cost(p1_active.id, [{"type": "R", "count": 2}])
    assert energy_sys.can_pay_cost(p1_active.id, [{"type": "C", "count": 1}])


# =============================================================================
# Combat
# =============================================================================

def _combat(game):
    combat = PokemonCombatManager(game.state)
    combat.pipeline = game.pipeline
    return combat


def test_damage_without_weakness_is_unchanged():
    # Charmander (Fire) hits Squirtle, which is weak to Lightning.
    game, _p1, _p2, p1_active, p2_active = make_test_game()
    assert _combat(game).calculate_damage(p1_active.id, p2_active.id, 30) == 30


def test_weakness_doubles_damage():
    # Squirtle (Water) hits Charmander, which is weak to Water.
    game, _p1, _p2, p1_active, p2_active = make_test_game()
    assert _combat(game).calculate_damage(p2_active.id, p1_active.id, 20) == 40


def test_damage_becomes_damage_counters():
    game, _p1, _p2, p1_active, _ = make_test_game()
    _combat(game).apply_damage(p1_active.id, 30)
    assert p1_active.state.damage_counters == 3


def test_damage_counters_can_be_placed_directly():
    game, _p1, _p2, _, p2_active = make_test_game()
    _combat(game).place_damage_counters(p2_active.id, 2)
    assert p2_active.state.damage_counters == 2


def test_knocked_out_pokemon_goes_to_the_discard_pile():
    game, _p1, _p2, p1_active, _ = make_test_game()
    p1_active.state.damage_counters = 7  # 70 damage on 70 HP
    ko_events = _combat(game).check_knockouts()
    assert any(e.type == EventType.PKM_KNOCKOUT for e in ko_events)
    assert p1_active.zone == ZoneType.GRAVEYARD


# =============================================================================
# Status conditions
# =============================================================================

def test_poison_and_burn_stack():
    game, _p1, _p2, p1_active, _ = make_test_game()
    apply_status(p1_active.id, "poisoned", game.state)
    apply_status(p1_active.id, "burned", game.state)
    assert "burned" in p1_active.state.status_conditions
    assert "poisoned" in p1_active.state.status_conditions


def test_paralysis_replaces_sleep_and_keeps_poison():
    game, _p1, _p2, p1_active, _ = make_test_game()
    apply_status(p1_active.id, "poisoned", game.state)
    apply_status(p1_active.id, "asleep", game.state)
    assert "asleep" in p1_active.state.status_conditions

    apply_status(p1_active.id, "paralyzed", game.state)
    assert "paralyzed" in p1_active.state.status_conditions
    assert "asleep" not in p1_active.state.status_conditions
    assert "poisoned" in p1_active.state.status_conditions


def test_paralyzed_pokemon_cannot_attack_or_retreat():
    game, _p1, _p2, p1_active, _ = make_test_game()
    apply_status(p1_active.id, "paralyzed", game.state)
    ok, _msg = can_attack(p1_active.id, game.state)
    assert not ok
    ok, _msg = can_retreat(p1_active.id, game.state)
    assert not ok


def test_remove_all_status_clears_every_condition():
    game, _p1, _p2, p1_active, _ = make_test_game()
    for condition in ("poisoned", "burned", "paralyzed"):
        apply_status(p1_active.id, condition, game.state)
    remove_all_status(p1_active.id, game.state)
    assert len(p1_active.state.status_conditions) == 0


def test_status_applies_only_to_the_active_pokemon():
    game, _p1, p2, _, _ = make_test_game()
    pidgey = make_pokemon(
        name="Pidgey", hp=60, pokemon_type=PokemonType.COLORLESS.value,
        evolution_stage="Basic", attacks=[], retreat_cost=1,
    )
    bench_obj = _place(game, p2.id, pidgey, ZoneType.BENCH)
    apply_status(bench_obj.id, "poisoned", game.state)
    assert "poisoned" not in bench_obj.state.status_conditions


# =============================================================================
# Turn structure
# =============================================================================

def test_pokemon_game_uses_the_pokemon_turn_manager():
    game = Game(mode="pokemon")
    game.add_player("Alice")
    game.add_player("Bob")
    assert isinstance(game.turn_manager, PokemonTurnManager)


def test_player_tracks_turn_limits_and_prizes():
    game = Game(mode="pokemon")
    p1 = game.add_player("Alice")
    game.add_player("Bob")
    for flag in ("energy_attached_this_turn", "supporter_played_this_turn",
                 "retreated_this_turn", "prizes_remaining"):
        assert hasattr(p1, flag)


# =============================================================================
# Evolution
# =============================================================================

CHARMELEON = make_pokemon(
    name="Charmeleon", hp=100, pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 1", evolves_from="Charmander",
    attacks=[{"name": "Slash", "cost": [{"type": "C", "count": 2}], "damage": 30, "text": ""}],
    weakness_type=PokemonType.WATER.value, retreat_cost=2,
)


def _evolution_game():
    """Charmander in play for 2 turns on game turn 3, Charmeleon in hand."""
    game, p1, _p2, p1_active, _ = make_test_game()
    turn_mgr = game.turn_manager
    turn_mgr.pkm_turn_state.game_turn_count = 3
    p1_active.state.turns_in_play = 2
    char_obj = _place(game, p1.id, CHARMELEON, ZoneType.HAND)
    return game, p1, turn_mgr, p1_active, char_obj


def test_evolution_is_legal_after_the_first_turn():
    _game, _p1, turn_mgr, p1_active, char_obj = _evolution_game()
    ok, _msg = turn_mgr.can_evolve(p1_active.id, char_obj.id)
    assert ok


def test_evolving_keeps_energy_and_damage_and_clears_status():
    game, p1, turn_mgr, p1_active, char_obj = _evolution_game()
    e1 = _place(game, p1.id, FIRE_ENERGY, ZoneType.HAND)
    p1_active.state.attached_energy.append(e1.id)
    p1_active.state.damage_counters = 2
    p1_active.state.status_conditions.add("poisoned")

    events = turn_mgr.evolve_pokemon(p1_active.id, char_obj.id)

    assert any(e.type == EventType.PKM_EVOLVE for e in events)
    assert p1_active.name == "Charmeleon"
    assert len(p1_active.state.attached_energy) == 1
    assert p1_active.state.damage_counters == 2
    assert len(p1_active.state.status_conditions) == 0
    assert p1_active.state.evolved_this_turn


def test_a_pokemon_evolves_once_per_turn():
    game, p1, turn_mgr, p1_active, char_obj = _evolution_game()
    turn_mgr.evolve_pokemon(p1_active.id, char_obj.id)
    stage2 = make_pokemon(
        name="Charizard ex", hp=330, pokemon_type=PokemonType.FIRE.value,
        evolution_stage="Stage 2", evolves_from="Charmeleon",
        attacks=[], retreat_cost=2,
    )
    stage2_obj = _place(game, p1.id, stage2, ZoneType.HAND)
    ok, _msg = turn_mgr.can_evolve(p1_active.id, stage2_obj.id)
    assert not ok


# =============================================================================
# Zones and systems
# =============================================================================

def test_pokemon_game_creates_its_zones():
    game = Game(mode="pokemon")
    p1 = game.add_player("Alice")
    game.add_player("Bob")
    for key in (f"active_spot_{p1.id}", f"bench_{p1.id}", f"prize_cards_{p1.id}",
                "stadium_zone", "lost_zone"):
        assert key in game.state.zones


def test_pokemon_game_uses_the_pokemon_systems():
    game = Game(mode="pokemon")
    game.add_player("Alice")
    game.add_player("Bob")
    assert game.state.game_mode == "pokemon"
    assert isinstance(game.mana_system, PokemonEnergySystem)
    assert isinstance(game.combat_manager, PokemonCombatManager)


def test_create_object_files_a_card_in_the_library():
    game = Game(mode="pokemon")
    p1 = game.add_player("Alice")
    game.add_player("Bob")
    obj = _place(game, p1.id, CHARMANDER, ZoneType.LIBRARY)
    assert obj.id in game.state.zones[f"library_{p1.id}"].objects
    assert obj.zone == ZoneType.LIBRARY


# =============================================================================
# Game setup
# =============================================================================

def _starter_game():
    game = Game(mode="pokemon")
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    game.setup_pokemon_player(p1, make_fire_deck())
    game.setup_pokemon_player(p2, make_water_deck())
    return game, p1, p2


def test_starter_decks_put_sixty_cards_in_each_library():
    game, p1, p2 = _starter_game()
    assert len(game.state.zones[f"library_{p1.id}"].objects) == 60
    assert len(game.state.zones[f"library_{p2.id}"].objects) == 60


async def test_setup_places_an_active_pokemon_and_six_prizes():
    game, p1, p2 = _starter_game()
    turn_mgr = game.turn_manager
    turn_mgr.turn_order = [p1.id, p2.id]
    await turn_mgr.setup_game()

    assert len(game.state.zones[f"active_spot_{p1.id}"].objects) > 0
    assert len(game.state.zones[f"active_spot_{p2.id}"].objects) > 0
    assert len(game.state.zones[f"prize_cards_{p1.id}"].objects) == 6
    assert p1.prizes_remaining == 6


# =============================================================================
# Isperia ex, Supreme Judgment: swap in a chosen opposing Bench Pokemon
# =============================================================================

def _make_judgment_scenario(bench_specs):
    """Isperia ex Active for p1; Squirtle Active and ``bench_specs`` Bench for p2.

    ``bench_specs`` = ``[(name, max_hp, damage_counters), ...]``.
    """
    game = Game(mode="pokemon")
    p1 = game.add_player("Judge")
    p2 = game.add_player("Defendant")
    isperia = _place(game, p1.id, ISPERIA_SUPREME_JUDGE_EX, ZoneType.ACTIVE_SPOT)
    opp_active = _place(game, p2.id, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    bench_objs = []
    for name, max_hp, damage in bench_specs:
        cdef = make_pokemon(
            name=name, hp=max_hp, pokemon_type=PokemonType.GRASS.value,
            evolution_stage="Basic",
            attacks=[{"name": "Stub", "cost": [{"type": "G", "count": 1}],
                      "damage": 10, "text": ""}],
            weakness_type=PokemonType.FIRE.value, retreat_cost=1,
        )
        bobj = _place(game, p2.id, cdef, ZoneType.BENCH)
        bobj.state.damage_counters = damage
        bench_objs.append(bobj)
    return game, p1, p2, isperia, opp_active, bench_objs


def _judgment_with_two_bench():
    # Hurt Hopper has 10 HP left (weakest), Healthy Hopper 90.
    return _make_judgment_scenario([("Hurt Hopper", 60, 5), ("Healthy Hopper", 90, 0)])


def test_supreme_judgment_asks_the_attacker_to_choose():
    # No AI handler is registered, so both players are human and the choice stays pending.
    game, p1, p2, isperia, opp_active, (weakest, healthy) = _judgment_with_two_bench()

    events = _supreme_judgment_effect(isperia, game.state)

    assert events == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.choice_type == "target"
    assert pc.player == p1.id
    assert pc.source_id == isperia.id
    assert weakest.id in _options(pc) and healthy.id in _options(pc)
    assert opp_active.id not in _options(pc)
    assert _active_id(game, p2.id) == opp_active.id


def test_supreme_judgment_heuristic_pick_is_the_weakest_bench_pokemon():
    game, _p1, _p2, isperia, _opp, (weakest, _healthy) = _judgment_with_two_bench()
    _supreme_judgment_effect(isperia, game.state)
    assert _heuristic_pick(game.state.pending_choice) == [weakest.id]


def test_supreme_judgment_handler_swaps_in_the_chosen_pokemon():
    game, _p1, p2, isperia, opp_active, (weakest, _healthy) = _judgment_with_two_bench()
    _supreme_judgment_effect(isperia, game.state)
    pc = game.state.pending_choice

    handler_events = _handler(pc)(pc, [weakest.id], game.state)

    assert len(handler_events) == 1 and handler_events[0].type == EventType.PKM_SWITCH
    assert _active_id(game, p2.id) == weakest.id
    assert opp_active.id in game.state.zones[f"bench_{p2.id}"].objects


def test_supreme_judgment_with_an_empty_bench_does_nothing():
    game, _p1, _p2, isperia, _opp, _bench = _make_judgment_scenario([])
    assert _supreme_judgment_effect(isperia, game.state) == []
    assert game.state.pending_choice is None


# =============================================================================
# Switch
# =============================================================================

def test_switch_asks_for_a_bench_pokemon():
    game, p1, _p2, _ = _two_actives()
    weak_bench = _bench_pokemon(game, p1.id, "WeakBench", 60, PokemonType.GRASS.value)
    strong_bench = _bench_pokemon(game, p1.id, "StrongBench", 120, PokemonType.WATER.value)

    assert _switch_effect(_played(p1.id), game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.choice_type == "target"
    assert pc.player == p1.id
    assert weak_bench.id in _options(pc) and strong_bench.id in _options(pc)
    assert _heuristic_pick(pc) == [strong_bench.id]


def test_switch_handler_promotes_the_chosen_pokemon():
    game, p1, _p2, _ = _two_actives()
    _bench_pokemon(game, p1.id, "WeakBench", 60, PokemonType.GRASS.value)
    strong_bench = _bench_pokemon(game, p1.id, "StrongBench", 120, PokemonType.WATER.value)
    _switch_effect(_played(p1.id), game.state)
    pc = game.state.pending_choice

    handler_events = _handler(pc)(pc, [strong_bench.id], game.state)

    assert len(handler_events) == 1 and handler_events[0].type == EventType.PKM_SWITCH
    assert _active_id(game, p1.id) == strong_bench.id


def test_switch_with_an_empty_bench_does_nothing():
    game, p1, _p2, _ = _two_actives()
    assert _switch_effect(_played(p1.id), game.state) == []
    assert game.state.pending_choice is None


# =============================================================================
# Boss's Orders
# =============================================================================

def test_boss_orders_asks_for_an_opposing_bench_pokemon():
    game, p1, p2, _ = _two_actives()
    opp_weak = _bench_pokemon(game, p2.id, "OppWeak", 60, PokemonType.GRASS.value, damage=4)
    opp_strong = _bench_pokemon(game, p2.id, "OppStrong", 120, PokemonType.WATER.value)

    assert _boss_orders_effect(_played(p1.id), game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert opp_weak.id in _options(pc) and opp_strong.id in _options(pc)
    # OppWeak has 20 HP left, the weakest body.
    assert _heuristic_pick(pc) == [opp_weak.id]


def test_boss_orders_with_an_empty_opposing_bench_does_nothing():
    game, p1, _p2, _ = _two_actives()
    assert _boss_orders_effect(_played(p1.id), game.state) == []


# =============================================================================
# Potion
# =============================================================================

def test_potion_asks_for_a_damaged_pokemon():
    game, p1, _p2, p1_active = _two_actives()
    p1_active.state.damage_counters = 2
    hurt_bench = _bench_pokemon(game, p1.id, "Hurt", 60, PokemonType.GRASS.value, damage=5)

    assert _potion_effect(_played(p1.id), game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert p1_active.id in _options(pc) and hurt_bench.id in _options(pc)
    assert _heuristic_pick(pc) == [hurt_bench.id]  # the most damaged


def test_potion_with_no_damaged_pokemon_does_nothing():
    game, p1, _p2, _ = _two_actives()
    assert _potion_effect(_played(p1.id), game.state) == []


# =============================================================================
# Plaxcaster Frogling
# =============================================================================

def test_plaxcaster_frogling_heals_a_chosen_damaged_bench_pokemon():
    game, p1, _p2, plax, _opp = _make_game_p1_active(PLAXCASTER_FROGLING)
    _bench_pokemon(game, p1.id, "Healthy", 90, PokemonType.WATER.value, damage=0)
    hurt = _bench_pokemon(game, p1.id, "Hurt", 80, PokemonType.WATER.value, damage=3)

    assert _plaxcaster_frogling_effect(plax, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert _heuristic_pick(pc) == [hurt.id]  # the first damaged one

    handler_events = _handler(pc)(pc, [hurt.id], game.state)
    assert len(handler_events) == 1 and handler_events[0].type == EventType.PKM_HEAL
    assert hurt.state.damage_counters == 1


def test_plaxcaster_frogling_with_an_empty_bench_does_nothing():
    game, _p1, _p2, plax, _opp = _make_game_p1_active(PLAXCASTER_FROGLING)
    assert _plaxcaster_frogling_effect(plax, game.state) == []


# =============================================================================
# Cytoplast Manipulator
# =============================================================================

def _cytoplast_with_energy():
    game, p1, p2, cyto, opp = _make_game_p1_active(CYTOPLAST_MANIPULATOR)
    energy = _place(game, p1.id, GRASS_ENERGY, ZoneType.BATTLEFIELD)
    cyto.state.attached_energy.append(energy.id)
    return game, p1, cyto


def test_cytoplast_manipulator_asks_for_a_bench_pokemon():
    game, p1, cyto = _cytoplast_with_energy()
    bench_a = _bench_pokemon(game, p1.id, "BenchA", 90, PokemonType.GRASS.value)
    _bench_pokemon(game, p1.id, "BenchB", 120, PokemonType.GRASS.value)

    assert _cytoplast_manipulator_effect(cyto, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert _heuristic_pick(pc) == [bench_a.id]


def test_cytoplast_manipulator_with_an_empty_bench_does_nothing():
    game, _p1, cyto = _cytoplast_with_energy()
    assert _cytoplast_manipulator_effect(cyto, game.state) == []


def test_cytoplast_manipulator_without_attached_energy_does_nothing():
    game, p1, _p2, cyto, _opp = _make_game_p1_active(CYTOPLAST_MANIPULATOR)
    _bench_pokemon(game, p1.id, "BenchX", 90, PokemonType.GRASS.value)
    assert _cytoplast_manipulator_effect(cyto, game.state) == []


# =============================================================================
# Trygon Predator, Reef Sunder
# =============================================================================

def _trygon_with_opp_energy():
    game, p1, p2, trygon, opp_active = _make_game_p1_active(TRYGON_PREDATOR)
    energy = _place(game, p2.id, GRASS_ENERGY, ZoneType.BATTLEFIELD)
    opp_active.state.attached_energy.append(energy.id)
    return game, p1, p2, trygon


def test_trygon_predator_asks_for_an_opposing_bench_pokemon():
    game, p1, p2, trygon = _trygon_with_opp_energy()
    opp_empty = _bench_pokemon(game, p2.id, "OppEmpty", 80, PokemonType.WATER.value)
    opp_loaded = _bench_pokemon(game, p2.id, "OppLoaded", 80, PokemonType.WATER.value)
    loaded_energy = _place(game, p2.id, GRASS_ENERGY, ZoneType.BATTLEFIELD)
    opp_loaded.state.attached_energy.append(loaded_energy.id)

    assert _reef_sunder_effect(trygon, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert opp_empty.id in _options(pc) and opp_loaded.id in _options(pc)
    assert _heuristic_pick(pc) == [opp_empty.id]  # the least Energy attached


def test_trygon_predator_with_an_empty_opposing_bench_discards_the_energy():
    game, _p1, _p2, trygon = _trygon_with_opp_energy()
    events = _reef_sunder_effect(trygon, game.state)
    assert any(ev.type == EventType.PKM_DISCARD_ENERGY for ev in events)
    assert game.state.pending_choice is None


def test_trygon_predator_without_opposing_energy_does_nothing():
    game, _p1, p2, trygon, _opp = _make_game_p1_active(TRYGON_PREDATOR)
    _bench_pokemon(game, p2.id, "OppBench", 70, PokemonType.WATER.value)
    assert _reef_sunder_effect(trygon, game.state) == []


# =============================================================================
# Emmara, Soul of the Accord
# =============================================================================

def _emmara_with_energy_in_deck():
    game, p1, _p2, emmara, _opp = _make_game_p1_active(EMMARA_SOUL_OF_THE_ACCORD)
    _place(game, p1.id, GRASS_ENERGY, ZoneType.LIBRARY)
    return game, p1, emmara


def test_emmara_asks_for_a_bench_pokemon():
    game, p1, emmara = _emmara_with_energy_in_deck()
    bench_a = _bench_pokemon(game, p1.id, "BenchA", 90, PokemonType.GRASS.value)
    _bench_pokemon(game, p1.id, "BenchB", 70, PokemonType.GRASS.value)

    assert _soul_of_the_accord_effect(emmara, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert _heuristic_pick(pc) == [bench_a.id]


def test_emmara_with_an_empty_bench_does_nothing():
    game, _p1, emmara = _emmara_with_energy_in_deck()
    assert _soul_of_the_accord_effect(emmara, game.state) == []


# =============================================================================
# Vitu-Ghazi, the City-Tree
# =============================================================================

def test_vitu_ghazi_asks_for_a_bench_pokemon_to_attach_to():
    game, p1, _p2, _ = _two_actives()
    b1 = _bench_pokemon(game, p1.id, "CB1", 90, PokemonType.GRASS.value)
    b2 = _bench_pokemon(game, p1.id, "CB2", 90, PokemonType.GRASS.value)
    b3 = _bench_pokemon(game, p1.id, "CB3", 90, PokemonType.GRASS.value)
    b2.state.attached_energy.append(_place(game, p1.id, GRASS_ENERGY, ZoneType.BATTLEFIELD).id)
    _place(game, p1.id, GRASS_ENERGY, ZoneType.HAND)

    # Heal events still emit at once; only the attach waits on the choice.
    _vitu_ghazi_effect(_played(p1.id), game.state)

    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert {b1.id, b2.id, b3.id} <= _options(pc)
    pick = _heuristic_pick(pc)
    assert pick is not None and pick[0] in {b1.id, b3.id}  # the least Energy attached


def test_vitu_ghazi_with_fewer_than_three_bench_pokemon_asks_nothing():
    game, p1, _p2, _ = _two_actives()
    _bench_pokemon(game, p1.id, "OnlyOne", 60, PokemonType.GRASS.value)
    _vitu_ghazi_effect(_played(p1.id), game.state)
    assert game.state.pending_choice is None


# =============================================================================
# Selesnya Cluestone
# =============================================================================

def _cluestone_deck(game, player_id):
    fighting = make_basic_energy("Fighting Energy", PokemonType.FIGHTING.value)
    _place(game, player_id, GRASS_ENERGY, ZoneType.LIBRARY)
    _place(game, player_id, fighting, ZoneType.LIBRARY)


def test_selesnya_cluestone_asks_for_a_bench_pokemon():
    game, p1, _p2, _ = _two_actives()
    b1 = _bench_pokemon(game, p1.id, "SLB1", 90, PokemonType.GRASS.value)
    b2 = _bench_pokemon(game, p1.id, "SLB2", 90, PokemonType.GRASS.value)
    b3 = _bench_pokemon(game, p1.id, "SLB3", 90, PokemonType.GRASS.value)
    b2.state.attached_energy.append(_place(game, p1.id, GRASS_ENERGY, ZoneType.BATTLEFIELD).id)
    _cluestone_deck(game, p1.id)

    assert _selesnya_cluestone_effect(_played(p1.id), game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert {b1.id, b2.id, b3.id} <= _options(pc)
    pick = _heuristic_pick(pc)
    assert pick is not None and pick[0] in {b1.id, b3.id}  # the least Energy attached


def test_selesnya_cluestone_with_fewer_than_three_bench_pokemon_asks_nothing():
    game, p1, _p2, _ = _two_actives()
    _bench_pokemon(game, p1.id, "OnlyOne", 60, PokemonType.GRASS.value)
    _bench_pokemon(game, p1.id, "OnlyTwo", 60, PokemonType.GRASS.value)
    _place(game, p1.id, GRASS_ENERGY, ZoneType.LIBRARY)
    _selesnya_cluestone_effect(_played(p1.id), game.state)
    assert game.state.pending_choice is None


# =============================================================================
# Skyknight Vanguard
# =============================================================================

def _skyknight_with_two_bench():
    game, p1, p2, sky, _opp = _make_game_p1_active(SKYKNIGHT_VANGUARD)
    _bench_pokemon(game, p1.id, "OwnBench1", 60, PokemonType.FIRE.value)
    _bench_pokemon(game, p1.id, "OwnBench2", 60, PokemonType.FIRE.value)
    return game, p1, p2, sky


def test_skyknight_vanguard_puts_counters_on_a_chosen_opposing_bench_pokemon():
    game, p1, p2, sky = _skyknight_with_two_bench()
    opp_weak = _bench_pokemon(game, p2.id, "OppWeak", 60, PokemonType.GRASS.value, damage=4)
    opp_strong = _bench_pokemon(game, p2.id, "OppStrong", 120, PokemonType.WATER.value)

    assert _skyknight_vanguard_effect(sky, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert opp_weak.id in _options(pc) and opp_strong.id in _options(pc)
    assert _heuristic_pick(pc) == [opp_weak.id]  # 20 HP left beats 120

    handler_events = _handler(pc)(pc, [opp_weak.id], game.state)
    assert (len(handler_events) == 1
            and handler_events[0].type == EventType.PKM_PLACE_DAMAGE_COUNTERS)
    assert opp_weak.state.damage_counters == 4 + 2


def test_skyknight_vanguard_with_an_empty_opposing_bench_does_nothing():
    game, _p1, _p2, sky = _skyknight_with_two_bench()
    assert _skyknight_vanguard_effect(sky, game.state) == []
    assert game.state.pending_choice is None


def test_skyknight_vanguard_needs_two_of_its_own_bench_pokemon():
    game, _p1, p2, sky, _opp = _make_game_p1_active(SKYKNIGHT_VANGUARD)
    _bench_pokemon(game, p2.id, "OppB", 60, PokemonType.GRASS.value)
    assert _skyknight_vanguard_effect(sky, game.state) == []


# =============================================================================
# Burning-Tree Emissary, Cascade
# =============================================================================

def test_burning_tree_emissary_asks_for_a_bench_pokemon():
    game, p1, _p2, btree, _opp = _make_game_p1_active(BURNING_TREE_EMISSARY)
    bench_a = _bench_pokemon(game, p1.id, "BTA", 90, PokemonType.GRASS.value)
    bench_b = _bench_pokemon(game, p1.id, "BTB", 70, PokemonType.GRASS.value)
    _place(game, p1.id, GRASS_ENERGY, ZoneType.LIBRARY)

    assert _cascade_attach_effect(btree, game.state) == []
    pc = game.state.pending_choice
    assert pc is not None
    assert pc.player == p1.id
    assert bench_a.id in _options(pc) and bench_b.id in _options(pc)
    assert _heuristic_pick(pc) == [bench_a.id]  # the first one


def test_burning_tree_emissary_with_an_empty_bench_does_nothing():
    game, p1, _p2, btree, _opp = _make_game_p1_active(BURNING_TREE_EMISSARY)
    _place(game, p1.id, GRASS_ENERGY, ZoneType.LIBRARY)
    assert _cascade_attach_effect(btree, game.state) == []
    assert game.state.pending_choice is None


def test_burning_tree_emissary_without_energy_in_the_deck_does_nothing():
    game, p1, _p2, btree, _opp = _make_game_p1_active(BURNING_TREE_EMISSARY)
    _bench_pokemon(game, p1.id, "BTNoDeck", 60, PokemonType.GRASS.value)
    assert _cascade_attach_effect(btree, game.state) == []
