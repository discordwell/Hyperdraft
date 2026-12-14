"""The medium Depths bot reads a used Exhaust ability as the engine does (DEP-13).

Regressions, failing at the wave-4 base (360f486bf): the bot read an Exhaust
(once-per-game) ability as used only while ``activations_this_turn`` was
above 0, and the engine refuses it by ``once_per_game_used``, so the bot
chose an ability the engine refuses.
"""

from __future__ import annotations

import copy

from src.ai.depths_adapter import ActivateAbility, DepthsAIAdapter, _ability_can_activate, _own_vessels
from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.submarine_fleet.decks import make_subs_flagship
from src.cards.interceptor_helpers import make_activated_ability
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.game import Game
from src.engine.types import ZoneType


def _game():
    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    for player in seats:
        depths.setup_depths_player(game, player, [], make_subs_flagship(f"{player.name} Flagship"))
        player.has_lost = False
    game.state.turn_number = 9
    game.state.active_player = seats[0].id
    return game, seats[0], seats[1]


def _put(game, owner_id: str, name: str, zone: ZoneType = ZoneType.HAND, band: DepthBand | None = None):
    card_def = DEPTHS_CARDS[name]
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )
    if band is not None:
        obj.state.depth_band = band
    return obj


def _exhaust_vessel(used: bool):
    """A seat whose only ability is a ``{1T}`` Exhaust ability on a Vessel, with 1T to pay it."""
    game, me, _opp = _game()
    vessel = _put(game, me.id, "Coastal Raider", ZoneType.BATTLEFIELD, DepthBand.SURFACE)

    ability = make_activated_ability(vessel, "{1T}", lambda source, state, targets: [],
                                     description="Exhaust: scry 1.", once_per_game=True)
    ability.once_per_game_used = used
    ability.activations_this_turn = 0
    me.tc, me.sc = 1, 0
    return game, me, vessel, ability


def test_a_used_exhaust_ability_cannot_be_activated():
    game, me, vessel, ability = _exhaust_vessel(used=True)

    assert depths.activate_ability(game, me.id, source_id=vessel.id, ability_index=0)[:2] == (False, "Already used")
    assert _ability_can_activate(ability, vessel, game.state) is False


def test_an_unused_exhaust_ability_can_be_activated():
    game, me, vessel, ability = _exhaust_vessel(used=False)

    assert _ability_can_activate(ability, vessel, game.state) is True
    assert depths.activate_ability(game, me.id, source_id=vessel.id, ability_index=0)[:2] == (True, "Ability activated")


def test_the_medium_bot_does_not_choose_a_used_exhaust_ability():
    game, me, _vessel, _ability = _exhaust_vessel(used=True)
    bot = DepthsAIAdapter("medium")

    assert bot._medium_pick_activate(game.state, me.id, _own_vessels(game.state, me.id)) is None


def test_the_medium_bot_chooses_an_unused_exhaust_ability():
    game, me, vessel, _ability = _exhaust_vessel(used=False)
    bot = DepthsAIAdapter("medium")

    assert bot._medium_pick_activate(game.state, me.id, _own_vessels(game.state, me.id)) == \
        ActivateAbility(vessel_id=vessel.id, ability_idx=0, target=None)
