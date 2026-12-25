"""Crush-Dive works once each turn per Vessel, and so do the loops built on depth changes (DEP-6).

Regressions, failing at the wave-4 base (360f486bf): every Crush-Dive trigger
fired on every dive and every surface of its Vessel, and Crush-Depth Doctrine
on every depth change, so a Vessel moved up and down for one Sonar a dive. A
Stalker Sub gained 1 Sonar on each of four changes in a turn, and Black Demon
X-7 at DEEP with the Doctrine in play dealt 20 to the enemy Flagship for 2S.
"""

from __future__ import annotations

import pytest

from depths_card_rig import new_game, pools, put
from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.types import CardType, EventType, ZoneType

MOVES = (EventType.DEPTHS_DIVE, EventType.DEPTHS_SURFACE_VESSEL)


def _surface(game, player, vessel):
    ok, message, _ = depths.surface_vessel(game, player.id, vessel_id=vessel.id)
    assert ok, message


def _dive(game, player, vessel):
    ok, message, _ = depths.dive_vessel(game, player.id, vessel_id=vessel.id)
    assert ok, message


def _damage_to(game, target, since: int) -> int:
    return sum(
        int(ev.payload.get("amount", 0) or 0)
        for ev in game.state.event_log[since:]
        if ev.type == EventType.DAMAGE and ev.payload.get("target") == target.id
    )


def test_stalker_sub_gains_once_for_four_depth_changes_in_a_turn():
    game, me, _opp = new_game()
    stalker = put(game, me, "Stalker Sub", band=DepthBand.MID)
    me.tc, me.sc = 0, 3

    _dive(game, me, stalker)
    _surface(game, me, stalker)
    _dive(game, me, stalker)
    _surface(game, me, stalker)

    assert pools(me) == (0, 3 - 2 + 1)  # two dives paid, one gain

    game.state.turn_number += 1
    _dive(game, me, stalker)
    assert pools(me) == (0, 2 - 1 + 1)


def test_black_demon_with_crush_depth_doctrine_deals_five_for_four_changes():
    game, me, opp = new_game()
    demon = put(game, me, "Black Demon X-7", band=DepthBand.DEEP)
    put(game, me, "Crush-Depth Doctrine")
    flagship = depths.get_flagship(opp.id, game.state)
    me.tc, me.sc = 0, 2
    since = len(game.state.event_log)

    _surface(game, me, demon)
    _dive(game, me, demon)
    _surface(game, me, demon)
    _dive(game, me, demon)

    assert _damage_to(game, flagship, since) == 4 + 1
    assert pools(me) == (0, 0)


def _doctrine_and_two_raiders():
    game, me, opp = new_game()
    put(game, me, "Crush-Depth Doctrine")
    first = put(game, me, "Coastal Raider", band=DepthBand.MID)
    second = put(game, me, "Coastal Raider", band=DepthBand.MID)
    return game, me, first, second, depths.get_flagship(opp.id, game.state)


def test_crush_depth_doctrine_hits_once_for_each_vessel_that_moves():
    # Holds at the base too: the limit is per Vessel, not one hit a turn.
    game, me, first, second, flagship = _doctrine_and_two_raiders()
    since = len(game.state.event_log)

    _surface(game, me, first)
    _surface(game, me, second)

    assert _damage_to(game, flagship, since) == 2


def test_crush_depth_doctrine_hits_a_vessel_once_each_turn():
    game, me, first, second, flagship = _doctrine_and_two_raiders()
    me.sc = 1
    since = len(game.state.event_log)

    _surface(game, me, first)
    _surface(game, me, first)
    assert _damage_to(game, flagship, since) == 1

    game.state.turn_number += 1
    _dive(game, me, first)
    _surface(game, me, second)
    assert _damage_to(game, flagship, since) == 3


def test_crush_capacitor_hits_once_each_turn():
    game, me, opp = new_game()
    host = put(game, me, "Coastal Raider", band=DepthBand.MID)
    capacitor = put(game, me, "Crush Capacitor", ZoneType.HAND)
    me.tc, me.sc = 10, 10
    ok, message, _ = depths.attach(game, me.id, attachment_id=capacitor.id, target_id=host.id)
    assert ok, message
    flagship = depths.get_flagship(opp.id, game.state)
    since = len(game.state.event_log)

    _surface(game, me, host)
    _dive(game, me, host)
    assert _damage_to(game, flagship, since) == 1

    game.state.turn_number += 1
    _surface(game, me, host)
    assert _damage_to(game, flagship, since) == 2


# ---------------------------------------------------------------------------
# Every card built on the one Crush-Dive trigger, computed from the cards
# ---------------------------------------------------------------------------

def _crush_dive_cards() -> list[str]:
    """The Vessels whose setup registers an interceptor tagged as Crush-Dive."""
    game, me, _opp = new_game()
    names = []
    for name, card in sorted(DEPTHS_CARDS.items()):
        if CardType.DEPTHS_VESSEL not in card.characteristics.types or not card.setup_interceptors:
            continue
        obj = put(game, me, name, band=DepthBand.MID)
        tagged = [
            interceptor for interceptor in game.state.interceptors.values()
            if interceptor.source == obj.id and getattr(interceptor, "depths_mechanic", None) == "Crush-Dive"
        ]
        if tagged:
            names.append(name)
    return names


CRUSH_DIVE_CARDS = _crush_dive_cards()


def test_the_crush_dive_tag_finds_every_crush_dive_vessel():
    printed = sorted(
        name for name, card in DEPTHS_CARDS.items()
        if CardType.DEPTHS_VESSEL in card.characteristics.types and "Crush-Dive" in (card.text or "")
    )
    assert CRUSH_DIVE_CARDS == printed
    assert len(CRUSH_DIVE_CARDS) >= 9


def _fired(game, vessel, since: int) -> int:
    """Events the Vessel's own trigger added since ``since`` (its moves left out)."""
    return sum(
        1 for ev in game.state.event_log[since:]
        if ev.source == vessel.id and ev.type not in MOVES
    )


@pytest.mark.parametrize("name", CRUSH_DIVE_CARDS)
def test_a_crush_dive_fires_once_each_turn(name):
    game, me, opp = new_game()
    vessel = put(game, me, name, band=DepthBand.MID)
    for _ in range(2):  # an undetected Vessel to detect on each turn
        put(game, opp, "Coastal Raider", band=DepthBand.SURFACE)
    put(game, me, "Coastal Raider", ZoneType.LIBRARY)  # a card to draw
    me.tc, me.sc = 0, 5

    since = len(game.state.event_log)
    _dive(game, me, vessel)
    first = _fired(game, vessel, since)
    since = len(game.state.event_log)
    _surface(game, me, vessel)
    second = _fired(game, vessel, since)
    game.state.turn_number += 1
    since = len(game.state.event_log)
    _dive(game, me, vessel)
    next_turn = _fired(game, vessel, since)

    assert (first > 0, second, next_turn > 0) == (True, 0, True)
