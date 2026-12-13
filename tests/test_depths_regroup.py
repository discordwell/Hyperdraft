"""The medium Depths bot plays its Regroup (DEP-4).

Regressions, failing at the wave-3 base (7851c1f6f): Regroup replayed the
Maneuver rules that had just answered Done, so the medium bot answered Done
on every Regroup call (22 of 22 in the seeded game, DEP-3), and the two main
phases shared one cap of ``MAX_ACTIONS_PER_PHASE``, so a busy Maneuver left
Regroup none. Regroup now also deploys the body the 1.5 ratio skipped, has
its own cap, and keeps back the Sonar to detect the opponent's biggest
attacker.
"""

from __future__ import annotations

import asyncio
import copy

from src.ai.depths_adapter import MAX_ACTIONS_PER_PHASE, DeployVessel, DepthsAIAdapter, Done
from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.submarine_fleet.decks import make_subs_flagship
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


def test_regroup_deploys_the_body_the_ratio_skipped():
    game, me, _opp = _game()
    demon = _put(game, me.id, "Black Demon X-7")  # {4T,4S}, 6/4: ratio 1.25
    me.tc, me.sc = 4, 4

    assert DepthsAIAdapter("medium").choose_regroup_action(game.state, me.id) == DeployVessel(card_id=demon.id)


def test_regroup_has_its_own_cap():
    game, me, _opp = _game()
    bot = DepthsAIAdapter("medium")
    me.tc = me.sc = 0
    for _ in range(MAX_ACTIONS_PER_PHASE):
        assert bot.choose_maneuver_action(game.state, me.id) == Done()
    raider = _put(game, me.id, "Coastal Raider")
    me.tc = 6

    assert bot.choose_regroup_action(game.state, me.id) == DeployVessel(card_id=raider.id)


def test_regroup_keeps_the_sonar_to_detect_the_biggest_attacker():
    # A silent-running Phantom at DEEP costs 3 + 1 = 4 Sonar to detect.
    game, me, opp = _game()
    _put(game, opp.id, "Type-XXI Phantom", ZoneType.BATTLEFIELD, DepthBand.DEEP)
    probe = _put(game, me.id, "Bottom-Crawler Probe")  # {2S}
    me.tc, me.sc = 6, 4

    assert DepthsAIAdapter("medium").choose_regroup_action(game.state, me.id) == Done()
    assert (me.tc, me.sc) == (6, 4)

    raider = _put(game, me.id, "Coastal Raider")  # {2T}
    assert DepthsAIAdapter("medium").choose_regroup_action(game.state, me.id) == DeployVessel(card_id=raider.id)
    assert probe.zone == ZoneType.HAND


async def _server_bot_regroup():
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
        state.players[bot].tc, state.players[bot].sc = 4, 4

        await game.turn_manager.phase_regroup(game, bot)
        return demon.zone
    finally:
        await session_manager.remove_session(response.match_id)


def test_a_server_bot_deploys_a_skipped_body_in_regroup():
    assert asyncio.run(asyncio.wait_for(_server_bot_regroup(), timeout=120)) == ZoneType.BATTLEFIELD
