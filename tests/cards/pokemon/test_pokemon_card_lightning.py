"""The Lightning Pokémon of the Scarlet & Violet pool do what they print.

Each test is named for its card and quotes the sentence it proves.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table
from src.engine.types import EventType, ZoneType


@pytest.mark.parametrize("seed,flip,status", [(1, "heads", {"paralyzed"}), (0, "tails", set())])
def test_pikachu_thunder_shock_paralyzes_on_heads(seed, flip, status):
    """Thunder Shock: "Flip a coin. If heads, your opponent's Active Pokemon is now Paralyzed." """
    table = Table()
    pikachu = table.card("Pikachu", ZoneType.ACTIVE_SPOT)
    table.power(pikachu, 0)
    target = table.card("Squirtle", ZoneType.ACTIVE_SPOT, owner=table.them)  # weak to Lightning
    table.state.rng_seed, table.state._rng = seed, None  # the flip is the game's first draw

    table.attack(0)

    assert target.state.damage_counters == 4
    assert [e.payload for e in table.logged(EventType.PKM_COIN_FLIP)] == [
        {"result": flip, "reason": "Thunder Shock", "pokemon_id": pikachu.id}]
    assert target.state.status_conditions == status


def test_pikachu_thunder_shock_paralysis_stops_the_next_attack():
    table = Table()
    pikachu = table.card("Pikachu", ZoneType.ACTIVE_SPOT)
    table.power(pikachu, 0)
    target = table.card("Lapras", ZoneType.ACTIVE_SPOT, owner=table.them)
    table.attach(target, "Water Energy")
    table.state.rng_seed, table.state._rng = 1, None

    table.attack(0)

    assert table.refusal(table.them, action_type="PKM_ATTACK", attack_index=0) == "Lapras is Paralyzed."


def test_raichu_thunderbolt_discards_all_energy_from_itself():
    """Thunderbolt: "Discard all Energy from this Pokemon." """
    table = Table()
    raichu = table.card("Raichu", ZoneType.ACTIVE_SPOT)
    table.power(raichu, 0)
    table.attach(raichu, "Lightning Energy")  # one more than the cost
    target = table.card("Gardevoir ex", ZoneType.ACTIVE_SPOT, owner=table.them)

    table.attack(0)

    assert target.state.damage_counters == 14
    assert raichu.state.attached_energy == []
    assert table.names("graveyard") == ["Lightning Energy"] * 4
    assert len(table.logged(EventType.PKM_DISCARD_ENERGY, pokemon_id=raichu.id)) == 4
