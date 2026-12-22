"""The Fire Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves. An attack
with no text beyond its damage is proved by its printed damage after Weakness
and Resistance.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table, printed_attack
from src.engine.types import EventType, ZoneType


@pytest.mark.parametrize("attacker,index,defender", [
    ("Charmeleon", 0, "Bulbasaur"),     # Slash
    ("Charmeleon", 1, "Bulbasaur"),     # Fire Fang
    ("Charizard ex", 0, "Bulbasaur"),   # Brave Wing
    ("Growlithe", 0, "Bulbasaur"),      # Bite
    ("Growlithe", 1, "Bulbasaur"),      # Flare
], ids=["charmeleon_slash", "charmeleon_fire_fang", "charizard_ex_brave_wing", "growlithe_bite", "growlithe_flare"])
def test_printed_damage_after_weakness_and_resistance(attacker, index, defender):
    placed, printed = printed_attack(attacker, index, defender)
    assert placed == printed


def test_charmander_ember_discards_an_energy():
    """Ember: "Discard an Energy from this Pokemon." """
    table = Table()
    charmander = table.card("Charmander", ZoneType.ACTIVE_SPOT)
    [fire] = table.power(charmander, 0)
    target = table.card("Pidgey", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(0)

    assert target.state.damage_counters == 3
    assert charmander.state.attached_energy == []
    assert table.zone("graveyard") == [fire.id]
    assert [e.payload for e in table.logged(EventType.PKM_DISCARD_ENERGY)] == [
        {"pokemon_id": charmander.id, "energy_id": fire.id}]


def test_charizard_ex_burning_dark_does_30_more_for_each_prize_the_opponent_took():
    """Burning Dark: "This attack does 30 more damage for each Prize card your
    opponent has taken." With the opponent at 2 Prizes left: 180 + 4 x 30."""
    table = Table()
    charizard = table.card("Charizard ex", ZoneType.ACTIVE_SPOT)
    table.power(charizard, 1)
    target = table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)  # neither weak nor resistant
    table.state.players[table.them].prizes_remaining = 2

    table.attack(1)

    assert target.state.damage_counters == 30


def test_charizard_ex_burning_dark_adds_before_weakness():
    table = Table()
    charizard = table.card("Charizard ex", ZoneType.ACTIVE_SPOT)
    table.power(charizard, 1)
    target = table.card("Venusaur ex", ZoneType.ACTIVE_SPOT, owner=table.them)  # weak to Fire, 340 HP
    table.card("Pidgey", ZoneType.BENCH, owner=table.them)
    table.state.players[table.them].prizes_remaining = 5

    table.attack(1)

    [placed] = table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=target.id)
    assert placed.payload["count"] == (180 + 30) * 2 // 10


def test_arcanine_heat_tackle_also_does_30_to_itself():
    """Heat Tackle: "This Pokemon also does 30 damage to itself." """
    table = Table()
    arcanine = table.card("Arcanine", ZoneType.ACTIVE_SPOT)
    table.power(arcanine, 0)
    target = table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(0)

    assert target.state.damage_counters == 12
    assert arcanine.state.damage_counters == 3
    assert [e.payload["count"] for e in table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=arcanine.id)] == [3]


def test_arcanine_knocked_out_by_its_own_heat_tackle_gives_its_prize():
    table = Table()
    arcanine = table.card("Arcanine", ZoneType.ACTIVE_SPOT, damage=10)  # 100 of 130 HP
    table.power(arcanine, 0)
    table.card("Pidgey", ZoneType.BENCH)
    table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(0)

    assert arcanine.zone == ZoneType.GRAVEYARD
    assert table.state.players[table.them].prizes_remaining == 5
    assert [e.payload["pokemon_id"] for e in table.logged(EventType.PKM_KNOCKOUT)] == [arcanine.id]
