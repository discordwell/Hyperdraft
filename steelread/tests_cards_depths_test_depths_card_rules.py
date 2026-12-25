"""Deploying a Vessel below its own band costs the dive: 1 Sonar a band (DEP-6).

Regression, failing at the wave-4 base (360f486bf): ``deploy_vessel`` honoured
an explicit band for free, so Coastal Raider (``{2T}``, default SURFACE) landed
at DEEP for 2T and no Sonar, and Black Demon X-7 dropped to CRUSH for its
printed 4T 4S.
"""

from __future__ import annotations

from depths_card_rig import new_game, pools, put
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.types import ZoneType


def _deploy(name: str, band: DepthBand, start: tuple[int, int]):
    game, me, _opp = new_game()
    card = put(game, me, name, ZoneType.HAND)
    me.tc, me.sc = start
    result = depths.deploy_vessel(game, me.id, card_id=card.id, depth_band=band)
    return result, card, me


def test_coastal_raider_at_deep_without_sonar_is_refused_and_pays_nothing():
    (ok, message, events), raider, me = _deploy("Coastal Raider", DepthBand.DEEP, (2, 0))

    assert (ok, message, events) == (False, "Needs 2T 3S, you have 2T 0S", [])
    assert raider.zone == ZoneType.HAND
    assert pools(me) == (2, 0)


def test_coastal_raider_at_deep_pays_a_sonar_for_each_band():
    (ok, message, _), raider, me = _deploy("Coastal Raider", DepthBand.DEEP, (2, 3))

    assert ok, message
    assert raider.zone == ZoneType.BATTLEFIELD
    assert raider.state.depth_band is DepthBand.DEEP
    assert pools(me) == (0, 0)


def test_black_demon_at_crush_costs_four_more_sonar():
    (ok, message, _), demon, me = _deploy("Black Demon X-7", DepthBand.CRUSH, (4, 4))

    assert (ok, message) == (False, "Needs 4T 8S, you have 4T 4S")
    assert demon.zone == ZoneType.HAND
    assert pools(me) == (4, 4)
    assert depths.deploy_cost(demon, DepthBand.CRUSH) == "{4T,8S}"


def test_a_band_above_the_default_costs_the_printed_price():
    # Holds at the base too: Type-XXI Phantom's own band is DEEP.
    (ok, message, _), phantom, me = _deploy("Type-XXI Phantom", DepthBand.SURFACE, (4, 2))

    assert ok, message
    assert phantom.state.depth_band is DepthBand.SURFACE
    assert pools(me) == (0, 0)


def test_no_band_lands_at_the_default_for_the_printed_price():
    # Holds at the base too: the bots and the recorder deploy with no band.
    game, me, _opp = new_game()
    phantom = put(game, me, "Type-XXI Phantom", ZoneType.HAND)
    me.tc, me.sc = 4, 2

    ok, message, _ = depths.deploy_vessel(game, me.id, card_id=phantom.id)

    assert ok, message
    assert phantom.state.depth_band is DepthBand.DEEP
    assert pools(me) == (0, 0)
