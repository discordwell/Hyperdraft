"""A bot-against-bot match deals each bot its own deck, from the match's own generator.

Watch-bot (``/bot-game``) and the spectator's demo matches (``create_match``
with ``bot_vs_bot``) drew their decks and heroes from the global ``random``,
so they moved with every other draw in the process: one match seed dealt
different decks. And ``create_match`` dealt a whole deck to the empty person
seat (``""``) in Magic, Minecraft, Pokemon, Finance and the Hearthstone
variants, while Cats, Clankers, Depths and the variants gave both bots the
same deck. The decks now come from ``bot_match_rng``: seeded by the game's
``state.rng_seed`` when it is set, else by one draw from the global stream.
"""

from __future__ import annotations

import asyncio
import random
from collections import Counter

import pytest
from fastapi import BackgroundTasks

from src.server.models import CreateMatchRequest, StartBotGameRequest
from src.server.modes.cats import cats_state, seat_of
from src.server.routes.bot_game import active_bot_games, start_bot_game
from src.server.routes.match import create_match
from src.server.session import session_manager

MATCH_SEED = 7
GLOBAL_SEEDS = (1, 2, 3, 4, 5, 6)


async def _with_match_seed(make, seed):
    """Run ``make`` with ``state.rng_seed`` set at session creation, as the recorder does."""
    if seed is None:
        return await make()
    original = session_manager.create_session

    async def seeded(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = seed
        return made

    session_manager.create_session = seeded  # type: ignore[method-assign]
    try:
        return await make()
    finally:
        session_manager.create_session = original  # type: ignore[method-assign]


async def _bot_vs_bot_match(game_mode, seed, **fields):
    response = await _with_match_seed(lambda: create_match(
        request=CreateMatchRequest(mode="bot_vs_bot", game_mode=game_mode, player_name="Spectator", **fields),
        background_tasks=BackgroundTasks(),
    ), seed)
    return session_manager.get_session(response.match_id)


async def _bot_game(mode, seed, **fields):
    response = await _with_match_seed(lambda: start_bot_game(
        StartBotGameRequest(mode=mode, delay_ms=0, **fields), BackgroundTasks()), seed)
    active_bot_games.pop(response.game_id, None)
    return session_manager.get_session(response.game_id)


def _dealt(session) -> list[tuple]:
    """Per seat in seat order: its deck id, the cards it owns, and its deck list (Cats)."""
    state = session.game.state
    return [
        (
            session.deck_id_by_player.get(pid),
            sorted(Counter(obj.name for obj in state.objects.values() if obj.owner == pid).items()),
            sorted(card.name for card in session.deck_card_defs_by_player.get(pid, [])),
        )
        for pid in session.player_ids
    ]


# Each bot-against-bot branch that draws a deck or a hero, by route.
MATCH_DRAWS = ("minecraft", "yugioh", "pokemon", "hearthstone", "finance", "clankers", "cats", "depths", "mtg")
BOT_GAME_DRAWS = {
    "yugioh": {}, "pokemon": {}, "scp": {}, "clankers": {}, "cats": {}, "finance": {}, "depths": {},
    "hearthstone": {},
    "mtg": {"bot1_deck_id": "no such deck", "bot2_deck_id": "no such deck"},
}


def _deals_across_global_seeds(make) -> list:
    async def run():
        dealt = []
        for global_seed in GLOBAL_SEEDS:
            random.seed(global_seed)
            session = await make(MATCH_SEED)
            dealt.append(_dealt(session))
            await session_manager.remove_session(session.id)
        return dealt

    return asyncio.run(run())


@pytest.mark.parametrize("game_mode", MATCH_DRAWS)
def test_a_bot_vs_bot_match_deals_by_its_seed(game_mode):
    dealt = _deals_across_global_seeds(lambda seed: _bot_vs_bot_match(game_mode, seed))
    assert all(d == dealt[0] for d in dealt), f"{game_mode}: one match seed dealt different decks"


@pytest.mark.parametrize("mode", sorted(BOT_GAME_DRAWS))
def test_a_watched_bot_game_deals_by_its_seed(mode):
    dealt = _deals_across_global_seeds(lambda seed: _bot_game(mode, seed, **BOT_GAME_DRAWS[mode]))
    assert all(d == dealt[0] for d in dealt), f"{mode}: one match seed dealt different decks"


def _deck(session, pid):
    """A seat's deck as dealt at creation: its deck id where the session
    records one, else the cards in its library and hand."""
    if session.deck_id_by_player.get(pid):
        return session.deck_id_by_player[pid]
    state = session.game.state
    held = [*state.zones[f"library_{pid}"].objects, *state.zones[f"hand_{pid}"].objects]
    return sorted(state.objects[oid].name for oid in held)


def _library_size(session, pid) -> int:
    if session.game.state.game_mode == "cats":
        return len(cats_state(session).seats[seat_of(session, pid)].library)
    return len(session.game.state.zones[f"library_{pid}"].objects)


CREATE_BRANCHES = [
    ("mtg", None), ("minecraft", None), ("pokemon", None), ("finance", None), ("cats", None),
    ("clankers", None), ("depths", None), ("hearthstone", None), ("yugioh", None), ("scp", None),
    ("hearthstone", "stormrift"), ("hearthstone", "riftclash"), ("hearthstone", "frierenrift"),
]

@pytest.mark.parametrize("game_mode,variant", CREATE_BRANCHES,
                         ids=[f"{mode}-{variant}" if variant else mode for mode, variant in CREATE_BRANCHES])
def test_each_bot_gets_its_own_deck_and_the_empty_seat_none(game_mode, variant):
    async def run():
        random.seed(3)
        session = await _bot_vs_bot_match(game_mode, MATCH_SEED, variant=variant)
        try:
            state = session.game.state
            owned_by_nobody = [obj.name for obj in state.objects.values() if obj.owner == ""]
            assert owned_by_nobody == [], f"{len(owned_by_nobody)} objects dealt to the empty seat"
            assert "" not in session.deck_card_defs_by_player
            assert "" not in session.deck_id_by_player
            first, second = (_deck(session, pid) for pid in session.player_ids)
            assert first != second, "both bots were dealt the same deck"
            if variant:
                heroes = [state.objects[state.players[pid].hero_id].name for pid in session.player_ids]
                assert heroes[0] != heroes[1], f"both bots play {heroes[0]}"
            await session.start_game()
            sizes = {pid: _library_size(session, pid) for pid in session.player_ids}
            assert len(sizes) == 2 and all(sizes.values()), f"a bot has no library: {sizes}"
        finally:
            await session_manager.remove_session(session.id)

    asyncio.run(run())


@pytest.mark.parametrize("game_mode", ("cats", "depths", "minecraft"))
def test_with_no_match_seed_the_global_seed_alone_replays(game_mode):
    """A caller that seeds only the global ``random`` still gets the same decks."""
    async def run():
        dealt = []
        for _ in range(2):
            random.seed(11)
            session = await _bot_vs_bot_match(game_mode, None)
            dealt.append(_dealt(session))
            await session_manager.remove_session(session.id)
        return dealt

    first, second = asyncio.run(run())
    assert first == second


@pytest.mark.parametrize("game_mode", ("mtg", "hearthstone", "pokemon", "yugioh", "minecraft", "finance",
                                       "depths", "cats", "clankers", "scp"))
def test_a_match_with_a_person_still_deals_both_seats(game_mode):
    """A guard: a human-against-bot match is made as before, a deck to each seat."""
    async def run():
        random.seed(3)
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode=game_mode, player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        session = session_manager.get_session(response.match_id)
        try:
            assert session.player_ids == [response.player_id, response.opponent_id]
            decks = {pid: _deck(session, pid) for pid in session.player_ids}
            assert all(decks.values()), f"a seat has no deck: {decks}"
        finally:
            await session_manager.remove_session(session.id)

    asyncio.run(run())
