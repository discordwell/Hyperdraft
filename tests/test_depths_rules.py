"""Depths plays by one set of rules, and the ``?`` sheet states them (DEP-2).

Regressions, each failing at the wave-2 base (8ced7db79):

- Two detection tables disagreed on PERISCOPE: ``depths.detection_cost`` said
  1 Sonar, combat charged 2.
- The fleet-wipe loss could not fire: ``count_vessels`` counted the Flagship,
  so a player left with nothing but a Flagship had 1 Vessel and played on.
"""

from __future__ import annotations

import copy

import pytest

from src.engine import depths, depths_combat
from src.engine.depths import DepthBand, setup_depths_player
from src.engine.game import Game
from src.engine.types import ZoneType


def _card(name: str):
    from src.cards.depths import SUBS_CARDS

    return SUBS_CARDS[name]


def _two_seat_game(deck=()):
    """Both seats set up with ``deck`` and a Flagship at PERISCOPE."""
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship

    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    for player in seats:
        setup_depths_player(game, player, list(deck), make_subs_flagship(f"{player.name} Flagship"))
    return game, seats[0], seats[1]


def _put(game, owner, name: str, zone: ZoneType, band: DepthBand | None = None):
    card_def = _card(name)
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )
    if band is not None:
        obj.state.depth_band = band
        obj.state.summoning_sickness = False
    return obj


# ---------------------------------------------------------------------------
# One detection table
# ---------------------------------------------------------------------------

def test_combat_reads_the_one_detection_table():
    assert depths_combat.DETECTION_DIFFICULTY is depths.DETECTION_DIFFICULTY


@pytest.mark.parametrize("band", list(DepthBand), ids=lambda b: b.name)
def test_detection_price_is_the_same_in_the_engine_and_in_combat(band):
    game, _, enemy = _two_seat_game()
    vessel = _put(game, enemy, "Coastal Raider", ZoneType.BATTLEFIELD, band)

    assert depths.detection_cost(band) == depths_combat.detection_cost(vessel, game.state)


def test_detection_costs_one_two_two_three_four_from_surface_to_crush():
    assert [depths.detection_cost(band) for band in DepthBand] == [1, 2, 2, 3, 4]


def test_silent_running_costs_one_more_to_detect():
    game, _, enemy = _two_seat_game()
    for band in DepthBand:
        vessel = _put(game, enemy, "Periscope Recon", ZoneType.BATTLEFIELD, band)  # Silent Running
        assert depths_combat.detection_cost(vessel, game.state) == depths.detection_cost(band) + 1


# ---------------------------------------------------------------------------
# The fleet-wipe loss
# ---------------------------------------------------------------------------

def _only_a_flagship_left():
    """Player A's hand and library emptied into the graveyard, as ``probe_scuttle`` does."""
    from src.cards.depths.submarine_fleet.decks import make_subs_wolfpack_deck

    game, player, _ = _two_seat_game(make_subs_wolfpack_deck())
    for key in (f"library_{player.id}", f"hand_{player.id}"):
        zone = game.state.zones[key]
        for oid in list(zone.objects):
            game.state.objects[oid].zone = ZoneType.GRAVEYARD
        zone.objects.clear()
    return game, player


def _check_loss(player, state) -> bool:
    return depths._depths_mode_adapter_class()().check_loss(player, state)


def test_a_player_with_nothing_but_a_flagship_loses():
    game, player = _only_a_flagship_left()

    assert depths.get_flagship(player.id, game.state) is not None
    assert depths.count_vessels(player.id, game.state) == 0
    assert _check_loss(player, game.state) is True


def test_one_vessel_left_in_the_library_keeps_the_player_in():
    game, player = _only_a_flagship_left()
    _put(game, player, "Coastal Raider", ZoneType.LIBRARY)

    assert depths.count_vessels(player.id, game.state) == 1
    assert _check_loss(player, game.state) is False
