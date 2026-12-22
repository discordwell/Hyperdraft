"""The medium Depths bot saves for the body its ratio skips and lands it in Regroup (DEP-13).

Regressions, failing at the wave-4 base (360f486bf). The Maneuver spent every
Torpedo each turn, so the body the 1.5 ratio skips (Black Demon X-7
``{4T,4S}``, Fleet Admiral Yamamoto ``{6T,2S}``) was never affordable at
Regroup and the medium bot took no Regroup action in play. The Maneuver now
keeps that body's charges, across turns, and Regroup deploys it once they are
banked. And the bot read an Exhaust (once-per-game) ability as used only
while ``activations_this_turn`` was above 0, where the engine refuses it by
``once_per_game_used``, so the bot chose an ability the engine refuses.
"""

from __future__ import annotations

import asyncio
import copy

from src.ai.depths_adapter import (
    ActivateAbility,
    DeployVessel,
    DepthsAIAdapter,
    Done,
    _ability_can_activate,
    _own_vessels,
)
from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.submarine_fleet.decks import make_subs_flagship
from src.cards.interceptor_helpers import make_activated_ability
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.game import Game
from src.engine.types import EventType, ZoneType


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


def _saving_seat(tc: int, sc: int):
    """A seat holding Black Demon X-7 (``{4T,4S}``, 6/4: ratio 1.25) and Coastal
    Raider (``{2T}``, 3/1: ratio 2.0), with Battery Reroute (``{2T}`` and ``{2S}``
    abilities) on its battlefield."""
    game, me, _opp = _game()
    demon = _put(game, me.id, "Black Demon X-7")
    raider = _put(game, me.id, "Coastal Raider")
    _put(game, me.id, "Battery Reroute", ZoneType.BATTLEFIELD)
    me.tc, me.sc = tc, sc
    return game, me, demon, raider


def test_the_maneuver_keeps_the_skipped_bodys_charges_for_regroup():
    game, me, demon, _raider = _saving_seat(4, 4)
    bot = DepthsAIAdapter("medium")

    assert bot.choose_maneuver_action(game.state, me.id) == Done()
    assert (me.tc, me.sc) == (4, 4)
    assert bot.choose_regroup_action(game.state, me.id) == DeployVessel(card_id=demon.id)


def test_the_maneuver_keeps_the_charges_while_the_body_is_not_yet_affordable():
    game, me, _demon, _raider = _saving_seat(3, 4)

    assert DepthsAIAdapter("medium").choose_maneuver_action(game.state, me.id) == Done()


def test_the_maneuver_plays_what_it_can_pay_above_the_kept_charges():
    game, me, _demon, raider = _saving_seat(6, 4)

    assert DepthsAIAdapter("medium").choose_maneuver_action(game.state, me.id) == DeployVessel(card_id=raider.id)


def test_with_no_skipped_body_the_maneuver_spends_as_before():
    game, me, _opp = _game()
    raider = _put(game, me.id, "Coastal Raider")
    _put(game, me.id, "Pack Runner")
    me.tc, me.sc = 4, 0

    assert DepthsAIAdapter("medium").choose_maneuver_action(game.state, me.id) == DeployVessel(card_id=raider.id)
    assert (me.tc, me.sc) == (4, 0)


async def _server_bot_saves_then_lands_the_body():
    import random

    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest
    from src.server.routes.match import create_match
    from src.server.session import session_manager

    random.seed(7)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="depths", player_name="Human"),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    try:
        await session.start_game()
        game, bot = session.game, response.opponent_id
        state = game.state
        hand, library = state.zones[f"hand_{bot}"], state.zones[f"library_{bot}"]
        for oid in list(hand.objects):
            hand.objects.remove(oid)
            library.objects.append(oid)
            state.objects[oid].zone = ZoneType.LIBRARY
        demon = _put(game, bot, "Black Demon X-7")
        raider = _put(game, bot, "Coastal Raider")
        state.players[bot].tc, state.players[bot].sc = 4, 4

        await game.turn_manager.phase_maneuver(game, bot)
        regroup_events = await game.turn_manager.phase_regroup(game, bot)
        landed = [
            ev for ev in regroup_events
            if ev.type == EventType.ZONE_CHANGE and ev.payload.get("object_id") == demon.id
            and ev.payload.get("to_zone_type") == ZoneType.BATTLEFIELD
        ]
        return demon.zone, raider.zone, len(landed)
    finally:
        await session_manager.remove_session(response.match_id)


def test_a_server_bot_saves_through_maneuver_and_lands_the_body_in_regroup():
    assert asyncio.run(asyncio.wait_for(_server_bot_saves_then_lands_the_body(), timeout=120)) == \
        (ZoneType.BATTLEFIELD, ZoneType.HAND, 1)
