"""The Depths bot plays with the engine's own types, and Hard plays cards.

Regressions for DEP-1:

- The bot used a private ``DepthBand`` copy (its import of ``src.engine.depths``
  failed on a name that module does not have), so every ``== DepthBand.X``
  against engine state was False. The case seen in play: a medium bot facing
  a Mine on SURFACE asked to "surface" its Vessels already at SURFACE, the
  engine refused, and the bot asked again until its 30-action cap, every turn
  (381 refused moves in the seeded minefield game below).
- Hard searched one action ahead on ``copy.deepcopy(state)``. In a game held by
  a ``GameSession`` with a human seat the copy fails (an asyncio Future), and
  Hard answered Done to everything: it never played a card. Hard now plays the
  medium policy.
"""

from __future__ import annotations

import asyncio
import contextlib
import copy
import random

from src.ai import depths_adapter
from src.ai.depths_adapter import DepthsAIAdapter, LayMine, SurfaceVessel
from src.engine import depths, depths_combat
from src.engine.depths import DepthBand, is_vessel, setup_depths_player
from src.engine.game import Game
from src.engine.types import CardType, EventType, ZoneType


def _card(deck_key: str, card_type: CardType, name: str | None = None):
    from src.cards.depths.decks import DEPTHS_STARTER_DECKS

    for card_def in DEPTHS_STARTER_DECKS[deck_key]():
        if card_type in card_def.characteristics.types and (name is None or card_def.name == name):
            return card_def
    raise LookupError(f"no {card_type} {name or ''} in {deck_key}")


def _two_seat_game():
    """A Depths game with both seats set up (Flagships at PERISCOPE) and empty hands."""
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship

    game = Game(mode="depths")
    seats = [game.add_player("Bot"), game.add_player("Opponent")]
    for player in seats:
        setup_depths_player(game, player, [], make_subs_flagship(f"{player.name} Flagship"))
    return game, seats[0], seats[1]


def _put(game, owner, card_def, zone: ZoneType, band: DepthBand | None = None):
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


def test_bot_uses_the_engine_types():
    assert depths_adapter.DepthBand is depths.DepthBand
    assert depths_adapter.AttackerSpec is depths_combat.AttackerSpec
    assert depths_adapter.BlockerSpec is depths_combat.BlockerSpec


def test_medium_lay_mine_meant_for_mid_lands_at_mid():
    game, bot, opp = _two_seat_game()
    vessel = _card("SUBS_wolfpack", CardType.DEPTHS_VESSEL)
    for _ in range(2):
        _put(game, opp, vessel, ZoneType.BATTLEFIELD, DepthBand.MID)
    mine = _put(game, bot, _card("ABYS_minefield", CardType.DEPTHS_MINE, "Shelf Mine"), ZoneType.HAND)
    bot.tc = bot.sc = 5

    action = DepthsAIAdapter(difficulty="medium").choose_maneuver_action(game.state, bot.id)

    assert isinstance(action, LayMine) and action.card_id == mine.id
    assert action.depth_band is DepthBand.MID  # where two of the opponent's three Vessels sit

    tm = game.turn_manager
    ok, message, _ = asyncio.run(tm.execute_action(bot.id, tm._normalise_action(action)))
    assert ok, message
    assert mine.zone == ZoneType.BATTLEFIELD
    assert mine.state.depth_band is DepthBand.MID


def test_medium_does_not_surface_a_vessel_already_at_surface():
    game, bot, opp = _two_seat_game()
    own = _put(game, bot, _card("SUBS_wolfpack", CardType.DEPTHS_VESSEL), ZoneType.BATTLEFIELD, DepthBand.SURFACE)
    _put(game, opp, _card("ABYS_minefield", CardType.DEPTHS_MINE, "Shelf Mine"), ZoneType.BATTLEFIELD, DepthBand.SURFACE)

    action = DepthsAIAdapter(difficulty="medium").choose_maneuver_action(game.state, bot.id)

    assert not (isinstance(action, SurfaceVessel) and action.vessel_id == own.id), (
        f"the bot asked to surface a Vessel already at SURFACE: {action}"
    )


def test_seeded_minefield_game_makes_no_refused_surface_move():
    from src.cards.depths.abyssal_expanse.decks import make_abys_flagship
    from src.cards.depths.decks import DEPTHS_STARTER_DECKS
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship

    random.seed(1)
    game = Game(mode="depths")
    seats = [game.add_player("Alice"), game.add_player("Bob")]
    game.state.rng_seed = 1
    tm = game.turn_manager
    for player in seats:
        tm.set_ai_handler(DepthsAIAdapter(difficulty="medium"), player.id)
        tm.set_ai_player(player.id)

    refused: list[str] = []
    execute = tm.execute_action

    async def recording_execute(player_id, action):
        result = await execute(player_id, action)
        if not result[0]:
            refused.append(f"{action.get('action_type')}: {result[1]}")
        return result

    tm.execute_action = recording_execute

    async def play():
        await tm.setup_game(
            game,
            DEPTHS_STARTER_DECKS["ABYS_minefield"](),
            DEPTHS_STARTER_DECKS["SUBS_wolfpack"](),
            make_abys_flagship(),
            make_subs_flagship(),
        )
        for _ in range(80):
            if game.is_game_over():
                break
            await tm.run_turn()

    asyncio.run(play())

    surface_mines = [
        ev for ev in game.state.event_log
        if ev.type == EventType.DEPTHS_LAY_MINE and ev.payload.get("depth_band") is DepthBand.SURFACE
    ]
    assert surface_mines, "precondition: the minefield deck laid a Mine on SURFACE"
    surface_refusals = [r for r in refused if r.startswith("DEPTHS_SURFACE_VESSEL")]
    assert surface_refusals == [], f"{len(surface_refusals)} refused surface moves, first: {surface_refusals[0]}"


async def _hard_bot_vs_idle_human(bot_turns: int) -> int:
    """Human vs Hard bot through the match route; the human ends every turn.

    Returns how many Vessels the bot deployed from its hand.
    """
    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest, PlayerActionRequest
    from src.server.routes.match import create_match
    from src.server.session import session_manager

    random.seed(7)
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="depths", player_name="Human", ai_difficulty="hard",
        ),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    session.game.state.rng_seed = 7
    human, bot = response.player_id, response.opponent_id

    async def run():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(run())
    tm = session.game.turn_manager
    try:
        while tm.turn_number < 2 * bot_turns and not loop_task.done():
            pending = session._pending_action_future
            if pending is not None and not pending.done() and session._pending_player_id == human:
                await session.handle_action(PlayerActionRequest(action_type="DEPTHS_END_TURN", player_id=human))
            await asyncio.sleep(0.002)
        if loop_task.done():
            loop_task.result()
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(response.match_id)

    state = session.game.state
    deployed = 0
    for ev in state.event_log:
        if ev.type != EventType.ZONE_CHANGE:
            continue
        obj = state.objects.get(ev.payload.get("object_id"))
        if (obj is not None and obj.owner == bot and is_vessel(obj)
                and ev.payload.get("from_zone_type") == ZoneType.HAND
                and ev.payload.get("to_zone_type") == ZoneType.BATTLEFIELD):
            deployed += 1
    return deployed


def test_hard_bot_deploys_vessels_against_a_human():
    deployed = asyncio.run(asyncio.wait_for(_hard_bot_vs_idle_human(bot_turns=4), timeout=120))
    assert deployed >= 1, "the Hard bot deployed no Vessel in four turns"
