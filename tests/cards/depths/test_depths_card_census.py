"""Every Depths card can be created and every Depths spell can be cast (DEP-4).

Regression, failing at the wave-3 base (7851c1f6f): casting Decoy Buoy raised
``AttributeError: 'CardDefinition' object has no attribute 'get'``. Its effect
passed a ``CardDefinition`` as ``CREATE_TOKEN``'s ``token``, which the handler
reads as a dict. It was the only one of the 330 cards whose creation or cast
raised.
"""

from __future__ import annotations

import pytest

from depths_card_rig import battlefield, new_game, put
from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.types import ZoneType

ZONES = (ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
SPELLS = sorted(name for name, card in DEPTHS_CARDS.items() if getattr(card, "cast_effect_fn", None))


def test_decoy_buoy_makes_a_decoy_vessel_at_surface():
    game, me, _opp = new_game()
    me.tc = 1
    buoy = put(game, me, "Decoy Buoy", ZoneType.HAND)
    before = {obj.id for obj in battlefield(game)}

    ok, message, _events = depths.cast_spell(game, me.id, card_id=buoy.id)

    made = [obj for obj in battlefield(game) if obj.id not in before]
    assert (ok, message) == (True, "Spell cast")
    assert len(made) == 1
    decoy = made[0]
    assert depths.is_vessel(decoy)
    assert decoy.name == "Decoy"
    assert "Decoy" in decoy.characteristics.subtypes
    assert (decoy.characteristics.power, decoy.characteristics.toughness) == (0, 2)
    assert decoy.state.depth_band is DepthBand.SURFACE
    assert decoy.state.is_token
    assert decoy.controller == me.id
    assert buoy.zone == ZoneType.GRAVEYARD


@pytest.mark.parametrize("name", sorted(DEPTHS_CARDS))
def test_every_card_is_created_in_every_zone(name):
    for zone in ZONES:
        game, me, _opp = new_game()
        obj = put(game, me, name, zone)
        assert obj.zone == zone


@pytest.mark.parametrize("name", SPELLS)
def test_every_spell_is_cast_with_a_vessel_on_each_side(name):
    game, me, opp = new_game()
    me.tc = me.sc = 10
    target = put(game, opp, "Coastal Raider", band=DepthBand.SURFACE)
    put(game, me, "Pack Runner", band=DepthBand.MID)
    spell = put(game, me, name, ZoneType.HAND)

    ok, message, _events = depths.cast_spell(game, me.id, card_id=spell.id, targets=[target.id])

    assert ok, message
    assert spell.zone != ZoneType.HAND
