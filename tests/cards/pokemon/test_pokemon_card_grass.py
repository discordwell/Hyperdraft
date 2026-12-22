"""The Grass Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves. An attack
with no text beyond its damage is proved by its printed damage after Weakness
and Resistance.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table, printed_attack
from src.engine.types import EventType, ZoneType


@pytest.mark.parametrize("attacker,index,defender", [
    ("Bulbasaur", 0, "Pidgey"),       # Vine Whip
    ("Ivysaur", 0, "Pidgey"),         # Razor Leaf
    ("Venusaur ex", 0, "Pidgey"),     # Razor Leaf
], ids=["bulbasaur_vine_whip", "ivysaur_razor_leaf", "venusaur_ex_razor_leaf"])
def test_printed_damage_after_weakness_and_resistance(attacker, index, defender):
    placed, printed = printed_attack(attacker, index, defender)
    assert placed == printed


def test_venusaur_ex_giant_bloom_heals_30_from_itself():
    """Giant Bloom: "Heal 30 damage from this Pokemon." """
    table = Table()
    venusaur = table.card("Venusaur ex", ZoneType.ACTIVE_SPOT, damage=5)
    table.power(venusaur, 1)
    target = table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(1)

    assert target.state.damage_counters == 26
    assert venusaur.state.damage_counters == 2
    assert [e.payload for e in table.logged(EventType.PKM_HEAL)] == [{"pokemon_id": venusaur.id, "amount": 30}]


def test_venusaur_ex_giant_bloom_heals_nothing_when_undamaged():
    table = Table()
    venusaur = table.card("Venusaur ex", ZoneType.ACTIVE_SPOT)
    table.power(venusaur, 1)
    table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(1)

    assert venusaur.state.damage_counters == 0
    assert table.logged(EventType.PKM_HEAL) == []
