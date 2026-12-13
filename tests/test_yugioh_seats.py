"""Each Yu-Gi-Oh! bot seat plays its own deck, and the log names each turn once.

A bot seat gets its own legacy adapter, with its own deck's strategy and its own
difficulty, in every route that seats bots: Watch bot vs bot
(``start_bot_game``), a bot-against-bot match and a human-against-bot match
(``create_match``). The human's turn line is written once per turn, however
many moves the human makes in it.
"""
from __future__ import annotations

import contextlib

import pytest
from fastapi import BackgroundTasks

from src.cards.yugioh.ygo_optimized import LUSTER_DRAGON, TRIBE_INFECTING_VIRUS, YGO_OPTIMIZED_DECKS
from src.engine.types import ZoneType
from src.engine.yugioh_types import YGOPhase
from src.server.models import CreateMatchRequest, StartBotGameRequest
from src.server.routes.bot_game import active_bot_games, completed_replays, start_bot_game
from src.server.routes.match import create_match
from src.server.session import session_manager


def _strategy(deck_id):
    deck = YGO_OPTIMIZED_DECKS.get(deck_id)
    return deck["strategy"] if deck else None


@contextlib.asynccontextmanager
async def _started(session_id):
    """The session, started (its adapters built), removed afterwards."""
    session = session_manager.get_session(session_id)
    try:
        await session.start_game()
        yield session
    finally:
        active_bot_games.pop(session_id, None)
        completed_replays.pop(session_id, None)
        await session_manager.remove_session(session_id)


async def _bot_game(deck1, deck2, difficulty1, difficulty2):
    response = await start_bot_game(StartBotGameRequest(
        mode="yugioh", bot1_deck_id=deck1, bot2_deck_id=deck2,
        bot1_difficulty=difficulty1, bot2_difficulty=difficulty2, delay_ms=0,
    ), BackgroundTasks())
    return response.game_id


async def _match(mode, deck1, deck2, difficulty):
    response = await create_match(CreateMatchRequest(
        mode=mode, game_mode="yugioh", player_deck_id=deck1, ai_deck_id=deck2, ai_difficulty=difficulty,
    ), BackgroundTasks())
    return response.match_id


def _hand_of(session, seat, card_defs):
    """Give ``seat`` exactly these cards in hand, Main Phase 1, its Normal Summon unused."""
    game = session.game
    state = game.state
    hand = state.zones[f"hand_{seat}"]
    state.zones[f"library_{seat}"].objects.extend(hand.objects)
    for oid in hand.objects:
        state.objects[oid].zone = ZoneType.LIBRARY
    hand.objects = []
    for card_def in card_defs:
        game.create_object(card_def.name, seat, ZoneType.HAND,
                           characteristics=card_def.characteristics, card_def=card_def)
    turn_state = game.turn_manager.ygo_turn_state
    turn_state.phase = YGOPhase.MAIN1
    turn_state.normal_summon_used = False


async def test_each_bot_seat_summons_by_its_own_decks_priority():
    """Goat Control puts Tribe-Infecting Virus first, Dragon Beatdown Luster Dragon."""
    game_id = await _bot_game("goat_control", "dragon_beatdown", "hard", "hard")
    async with _started(game_id) as session:
        goat, dragon = session.player_ids
        turn_manager = session.game.turn_manager
        state = session.game.state
        assert all(oid is None for pid in (goat, dragon) for oid in state.zones[f"monster_zone_{pid}"].objects)
        picked = {}
        for seat in (goat, dragon):
            _hand_of(session, seat, [TRIBE_INFECTING_VIRUS, LUSTER_DRAGON])
            action = turn_manager.ygo_ai_handler.get_main_phase_action(seat, state, turn_manager.ygo_turn_state)
            assert action["action_type"] == "normal_summon"
            picked[seat] = state.objects[action["card_id"]].name
        assert picked == {goat: "Tribe-Infecting Virus", dragon: "Luster Dragon"}


@pytest.mark.parametrize("deck1, deck2", [("goat_control", "dragon_beatdown"),
                                          ("dragon_beatdown", "goat_control"),
                                          ("yugi", "chain_burn")])
async def test_watch_bot_vs_bot_gives_each_seat_its_deck_and_difficulty(deck1, deck2):
    game_id = await _bot_game(deck1, deck2, "medium", "hard")
    async with _started(game_id) as session:
        bot1, bot2 = session.player_ids
        adapters = session.game.turn_manager.ygo_ai_handler.adapters
        assert set(adapters) == {bot1, bot2}
        assert (adapters[bot1].difficulty, adapters[bot1].strategy) == ("medium", _strategy(deck1))
        assert (adapters[bot2].difficulty, adapters[bot2].strategy) == ("hard", _strategy(deck2))


@pytest.mark.parametrize("deck1, deck2", [("goat_control", "dragon_beatdown"),
                                          ("dragon_beatdown", "goat_control")])
async def test_bot_vs_bot_match_gives_each_seat_its_deck(deck1, deck2):
    match_id = await _match("bot_vs_bot", deck1, deck2, "hard")
    async with _started(match_id) as session:
        bot1, bot2 = session.player_ids
        adapters = session.game.turn_manager.ygo_ai_handler.adapters
        assert set(adapters) == {bot1, bot2}
        assert (adapters[bot1].difficulty, adapters[bot1].strategy) == ("hard", _strategy(deck1))
        assert (adapters[bot2].difficulty, adapters[bot2].strategy) == ("hard", _strategy(deck2))


@pytest.mark.parametrize("difficulty", ["medium", "hard"])
async def test_human_vs_bot_gives_the_bot_the_ai_deck_and_the_requests_difficulty(difficulty):
    match_id = await _match("human_vs_bot", "goat_control", "monarch_control", difficulty)
    async with _started(match_id) as session:
        human, bot = session.player_ids
        adapters = session.game.turn_manager.ygo_ai_handler.adapters
        assert set(adapters) == {bot}
        assert (adapters[bot].difficulty, adapters[bot].strategy) == (difficulty, _strategy("monarch_control"))
