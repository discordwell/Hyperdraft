"""The Water Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves. An attack
with no text beyond its damage is proved by its printed damage after Weakness
and Resistance.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table, printed_attack
from src.engine.types import EventType, ZoneType


@pytest.mark.parametrize("attacker,index,defender", [
    ("Squirtle", 0, "Charmander"),       # Water Gun
    ("Wartortle", 0, "Charmander"),      # Wave Splash
    ("Blastoise ex", 0, "Charmander"),   # Surf
    ("Lapras", 1, "Charmander"),         # Splash Arch
], ids=["squirtle_water_gun", "wartortle_wave_splash", "blastoise_ex_surf", "lapras_splash_arch"])
def test_printed_damage_after_weakness_and_resistance(attacker, index, defender):
    placed, printed = printed_attack(attacker, index, defender)
    assert placed == printed


def test_blastoise_ex_twin_cannons_discards_2_energy():
    """Twin Cannons: "Discard 2 Energy from this Pokemon." Against a Fire Active, 280 doubles."""
    table = Table()
    blastoise = table.card("Blastoise ex", ZoneType.ACTIVE_SPOT)
    table.power(blastoise, 1)
    target = table.card("Arcanine", ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card("Pidgey", ZoneType.BENCH, owner=table.them)

    table.attack(1)

    [placed] = table.logged(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=target.id)
    assert placed.payload["count"] == 56
    assert len(blastoise.state.attached_energy) == 1
    assert table.names("graveyard") == ["Water Energy", "Water Energy"]
    assert len(table.logged(EventType.PKM_DISCARD_ENERGY, pokemon_id=blastoise.id)) == 2


def test_lapras_icy_wind_makes_the_defending_pokemon_asleep():
    """Icy Wind: "Your opponent's Active Pokemon is now Asleep." """
    table = Table()
    lapras = table.card("Lapras", ZoneType.ACTIVE_SPOT)
    table.power(lapras, 0)
    target = table.card("Venusaur ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(0)

    assert target.state.damage_counters == 3
    assert target.state.status_conditions == {"asleep"}
    assert [e.payload for e in table.logged(EventType.PKM_APPLY_STATUS)] == [
        {"pokemon_id": target.id, "condition": "asleep"}]
    assert table.refusal(table.them, action_type="PKM_ATTACK", attack_index=0) == "Venusaur ex is Asleep."
