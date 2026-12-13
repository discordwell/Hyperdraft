"""A person fights in Depths, chooses their discards and reads true numbers (DEP-5).

Regressions:

- The 0-power Flagship was a legal attacker and a legal interceptor, so a
  declaration could tap it for nothing (PUZ-dep). It is now refused with a
  reason.
"""

from __future__ import annotations

import copy

from src.engine import depths
from src.engine.depths_combat import (
    AttackerSpec,
    DepthsCombatManager,
    can_intercept,
    mark_detected,
)
from src.engine.types import ZoneType

from tests.test_depths_turn_server import _card_def

PERISCOPE = depths.DepthBand.PERISCOPE


# ---------------------------------------------------------------------------
# An engine game, no server
# ---------------------------------------------------------------------------

def _engine_game(library: str = "U-Boat Wolf-cub", cards: int = 10):
    """A Depths game with both seats set up, each library holding ``cards`` copies of ``library``."""
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship
    from src.engine.game import Game

    game = Game(mode="depths")
    seats = [game.add_player("Human"), game.add_player("Bot")]
    for player in seats:
        deck = [_card_def(library) for _ in range(cards)]
        depths.setup_depths_player(game, player, deck, make_subs_flagship(f"{player.name} Flagship"))
        player.has_lost = False
    return game, seats[0].id, seats[1].id


def _vessel(game, owner_id: str, name: str, band=PERISCOPE, *, ready: bool = True):
    card_def = _card_def(name)
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )
    obj.state.depth_band = band
    obj.state.summoning_sickness = not ready
    return obj


# ---------------------------------------------------------------------------
# Step 1: the Flagship is no attacker and no interceptor
# ---------------------------------------------------------------------------

def test_the_flagship_is_refused_as_an_attacker():
    game, a, b = _engine_game()
    state = game.state
    flagship, enemy = depths.get_flagship(a, state), depths.get_flagship(b, state)
    flagship.state.summoning_sickness = False
    state.active_player = a

    verdict = DepthsCombatManager()._validate_attacker(state, AttackerSpec(flagship.id, enemy.id, PERISCOPE))

    assert verdict == (False, "The Flagship does not attack")


def test_the_flagship_cannot_intercept():
    game, a, b = _engine_game()
    state = game.state
    flagship = depths.get_flagship(a, state)
    flagship.state.summoning_sickness = False
    raider = _vessel(game, b, "Coastal Raider")
    mark_detected(raider, state)

    assert can_intercept(flagship, AttackerSpec(raider.id, flagship.id, PERISCOPE), state) is False


def test_a_volley_naming_the_flagship_takes_only_the_vessel():
    game, a, b = _engine_game()
    state = game.state
    flagship, enemy = depths.get_flagship(a, state), depths.get_flagship(b, state)
    flagship.state.summoning_sickness = False
    raider = _vessel(game, a, "Coastal Raider")
    state.active_player = a

    ok, _message, accepted = DepthsCombatManager().declare_attackers(state, [
        AttackerSpec(flagship.id, enemy.id, PERISCOPE),
        AttackerSpec(raider.id, enemy.id, PERISCOPE),
    ])

    assert ok and [spec.vessel_id for spec in accepted] == [raider.id]
    assert (flagship.state.tapped, raider.state.tapped) == (False, True)
