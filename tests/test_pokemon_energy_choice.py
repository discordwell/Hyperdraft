"""The Energy a move discards is a field of the move (PLAN §1.3), where the choice changes anything.

Ember ("Discard an Energy from this Pokemon"), Twin Cannons and a retreat used to discard the Energy
``select_energy_for_cost`` picked, the first attached, whatever the player wanted. Now a Pokémon holding a Fire
and a Water that retreats for 1 or uses Ember offers one move per Energy it may discard
(``discard_energy_ids``), and the move discards the one it names. Where every way to pay has the same names
(all Fire), the move is listed once with no field and discards as before.
"""

from __future__ import annotations

import pytest

from src.cards.pokemon.sv_starter import CHARMANDER, FIRE_ENERGY, SQUIRTLE, WATER_ENERGY
from src.engine.game import Game
from src.engine.pokemon_legal_actions import (
    apply_pokemon_action, legal_pokemon_actions, refusal_reason, with_a_discard_named,
)
from src.engine.types import ZoneType


class Table:
    """Game turn 3, ``me`` went first and moves; each seat has an Active."""

    def __init__(self):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        for player in self.game.state.players.values():
            player.prizes_remaining = 6
        ts = self.game.turn_manager.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 3
        ts.first_player_id = ts.active_player_id = self.me

    def pokemon(self, card_def, zone, owner=None, energy=()):
        obj = self.game.create_object(name=card_def.name, owner_id=owner or self.me, zone=zone,
                                      characteristics=card_def.characteristics, card_def=card_def)
        obj.state.turns_in_play = 1
        for energy_def in energy:
            attached = self.game.create_object(name=energy_def.name, owner_id=owner or self.me,
                                               zone=ZoneType.BATTLEFIELD,
                                               characteristics=energy_def.characteristics, card_def=energy_def)
            obj.state.attached_energy.append(attached.id)
        return obj

    def names(self, obj) -> list[str]:
        return [self.game.state.objects[eid].name for eid in obj.state.attached_energy]

    def discarded(self) -> list[str]:
        return [self.game.state.objects[eid].name for eid in self.game.state.zones[f"graveyard_{self.me}"].objects]

    def moves(self, kind):
        return [a for a in legal_pokemon_actions(self.game, self.me) if a["type"] == kind]


@pytest.fixture
def mixed():
    """Charmander (retreat 1, Ember discards 1) holding a Fire then a Water, a Squirtle on the Bench."""
    t = Table()
    t.active = t.pokemon(CHARMANDER, ZoneType.ACTIVE_SPOT, energy=(FIRE_ENERGY, WATER_ENERGY))
    t.bench = t.pokemon(SQUIRTLE, ZoneType.BENCH)
    t.pokemon(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=t.them)
    t.water = t.active.state.attached_energy[1]
    t.fire = t.active.state.attached_energy[0]
    return t


def test_a_retreat_with_a_fire_and_a_water_is_offered_once_per_energy(mixed):
    retreats = mixed.moves("PKM_RETREAT")
    assert [(r["payload"].get("discard_energy_ids"), r["label"]) for r in retreats] == [
        ([mixed.fire], "Retreat Charmander; promote Squirtle; discard Fire Energy"),
        ([mixed.water], "Retreat Charmander; promote Squirtle; discard Water Energy"),
    ]


def test_the_person_picks_the_energy_a_retreat_discards(mixed):
    ok, reason, _ = apply_pokemon_action(mixed.game, mixed.me, {
        "action_type": "PKM_RETREAT", "bench_pokemon_id": mixed.bench.id, "discard_energy_ids": [mixed.water]})
    assert (ok, reason) == (True, "")
    assert mixed.names(mixed.active) == ["Fire Energy"]
    assert mixed.discarded() == ["Water Energy"]


def test_the_person_picks_the_energy_ember_discards(mixed):
    embers = mixed.moves("PKM_ATTACK")
    assert [a["payload"].get("discard_energy_ids") for a in embers] == [[mixed.fire], [mixed.water]]
    ok, reason, _ = apply_pokemon_action(mixed.game, mixed.me, {
        "action_type": "PKM_ATTACK", "attack_index": 0, "targets": [], "discard_energy_ids": [mixed.water]})
    assert (ok, reason) == (True, "")
    assert mixed.names(mixed.active) == ["Fire Energy"]
    assert mixed.discarded() == ["Water Energy"]


@pytest.mark.parametrize("named,expected", [
    (None, "Choose the Energy to discard."),
    ("theirs", "Choose Energy attached to Charmander."),
    ("both", "Choose 1 Energy to discard."),
    ("twice", "Choose each Energy once."),
])
def test_a_retreat_naming_the_wrong_energy_is_refused_and_changes_nothing(mixed, named, expected):
    theirs = mixed.pokemon(SQUIRTLE, ZoneType.BENCH, owner=mixed.them, energy=(WATER_ENERGY,))
    ids = {None: None, "theirs": [theirs.state.attached_energy[0]], "both": [mixed.fire, mixed.water],
           "twice": [mixed.water, mixed.water]}[named]
    action = {"action_type": "PKM_RETREAT", "bench_pokemon_id": mixed.bench.id}
    if ids is not None:
        action["discard_energy_ids"] = ids
    before = (list(mixed.active.state.attached_energy), list(mixed.game.state.zones[f"active_spot_{mixed.me}"].objects))
    assert refusal_reason(mixed.game, mixed.me, action) == expected
    assert apply_pokemon_action(mixed.game, mixed.me, action) == (False, expected, [])
    assert (list(mixed.active.state.attached_energy), list(mixed.game.state.zones[f"active_spot_{mixed.me}"].objects)) == before


def test_an_attack_naming_the_wrong_count_is_refused(mixed):
    action = {"action_type": "PKM_ATTACK", "attack_index": 0, "targets": [],
              "discard_energy_ids": [mixed.fire, mixed.water]}
    assert apply_pokemon_action(mixed.game, mixed.me, action) == (False, "Choose 1 Energy to discard.", [])
    assert mixed.names(mixed.active) == ["Fire Energy", "Water Energy"]


def test_a_pokemon_whose_energy_are_all_fire_is_listed_once_and_discards_as_before():
    t = Table()
    active = t.pokemon(CHARMANDER, ZoneType.ACTIVE_SPOT, energy=(FIRE_ENERGY, FIRE_ENERGY))
    bench = t.pokemon(SQUIRTLE, ZoneType.BENCH)
    t.pokemon(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=t.them)
    first = active.state.attached_energy[0]
    assert [a["payload"] for a in t.moves("PKM_RETREAT")] == [
        {"action_type": "PKM_RETREAT", "bench_pokemon_id": bench.id}]
    assert [a["payload"] for a in t.moves("PKM_ATTACK")] == [
        {"action_type": "PKM_ATTACK", "attack_index": 0, "targets": []}]
    ok, _, _ = apply_pokemon_action(t.game, t.me, {"action_type": "PKM_RETREAT", "bench_pokemon_id": bench.id})
    assert ok
    assert t.game.state.zones[f"graveyard_{t.me}"].objects == [first]


def test_the_legacy_bot_names_the_energy_its_attack_and_its_retreat_discard(mixed):
    """Regression (the wave-6 closing; PKM-7's verifier): the legacy bot sent ``PKM_ATTACK`` and ``PKM_RETREAT``
    with no Energy named, so with a Fire and a Water attached (a Beyond Ravnica guild deck) both were refused
    "Choose the Energy to discard." and it neither attacked nor retreated. It now names the first way to pay."""
    import asyncio

    from src.ai.pokemon_adapter import PokemonAIAdapter

    bot = PokemonAIAdapter(difficulty="medium")
    events = asyncio.run(bot._do_attack(mixed.me, mixed.game.state, mixed.game))
    assert "PKM_ATTACK_DECLARE" in {e.type.name for e in events}
    assert mixed.names(mixed.active) == ["Water Energy"] and mixed.discarded() == ["Fire Energy"]

    t = Table()
    active = t.pokemon(CHARMANDER, ZoneType.ACTIVE_SPOT, energy=(FIRE_ENERGY, WATER_ENERGY))
    bench = t.pokemon(SQUIRTLE, ZoneType.BENCH)
    t.pokemon(SQUIRTLE, ZoneType.ACTIVE_SPOT, owner=t.them)
    ok, reason, _ = apply_pokemon_action(t.game, t.me, with_a_discard_named(
        t.game, t.me, {"action_type": "PKM_RETREAT", "bench_pokemon_id": bench.id}))
    assert (ok, reason) == (True, "")
    assert t.names(active) == ["Water Energy"] and t.discarded() == ["Fire Energy"]
