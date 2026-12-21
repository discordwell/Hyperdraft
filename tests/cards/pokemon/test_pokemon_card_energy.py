"""The basic Energy cards of the Scarlet & Violet pool provide their own type.

Each test is named for its card: attached from the hand, the card pays one
Energy of its type and the turn's attachment is spent.
"""

from __future__ import annotations

import pytest

from pokemon_card_rig import Table
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.types import EventType, ZoneType

ENERGY = {"Fire Energy": "R", "Water Energy": "W", "Grass Energy": "G", "Lightning Energy": "L",
          "Psychic Energy": "P", "Fighting Energy": "F", "Darkness Energy": "D", "Metal Energy": "M"}


@pytest.mark.parametrize("name", ENERGY, ids=[name.lower().replace(" ", "_") for name in ENERGY])
def test_a_basic_energy_provides_its_type(name):
    table = Table()
    pidgey = table.card("Pidgey", ZoneType.ACTIVE_SPOT)
    energy = table.card(name, ZoneType.HAND)

    table.act(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id, target_id=pidgey.id)

    assert pidgey.state.attached_energy == [energy.id]
    assert PokemonEnergySystem(table.state).can_pay_cost(pidgey.id, [{"type": ENERGY[name], "count": 1}])
    assert [e.payload["energy_type"] for e in table.logged(EventType.PKM_ATTACH_ENERGY)] == [ENERGY[name]]
    assert table.refusal(action_type="PKM_ATTACH_ENERGY", energy_id=energy.id, target_id=pidgey.id) \
        == "You already attached Energy this turn."
