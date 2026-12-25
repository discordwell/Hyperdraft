"""The games as they were before the table (`/game/:id`, `src/engine/<game>.py`): nobody is sent there any more, and who has the
address can still open them. One promise for each: a match of two computers, begun as the site begins it, runs to its end, and
the cards of its decks can be played without an error."""
from __future__ import annotations

import asyncio
import random

import pytest
from fastapi import BackgroundTasks

from src.engine.types import ZoneType
from src.server.models import AIDifficulty, StartBotGameRequest
from src.server.modes.cats import cats_state
from src.server.routes import bot_game as route


def match(mode: str, seed: int):
    """One match on random decks. A card that trips raises (`HYPERDRAFT_STRICT`), and then the match has no replay."""
    async def play():
        level = (AIDifficulty.EASY, AIDifficulty.MEDIUM)[seed % 2]
        asked = StartBotGameRequest(mode=mode, bot1_difficulty=level, bot2_difficulty=level, delay_ms=0)
        session = route.active_bot_games.pop((await route.start_bot_game(asked, BackgroundTasks())).game_id)
        await route.run_bot_game(session)
        return session
    random.seed(seed)
    session = asyncio.run(play())
    assert route.completed_replays.pop(session.id, None) is not None, "it stopped with an error, printed above"
    return session


def cards(session) -> tuple[set, set]:
    """The names dealt to both sides, and those of them that came out of the hand."""
    if (cats := cats_state(session)) is not None:
        dealt = {f"s{seat}c{i}": card.name for seat, side in enumerate(cats.seats) for i, card in enumerate(side.deck)}
        kept = {i for side in cats.seats for i in (*side.hand, *side.library)}
        return set(dealt.values()), {name for i, name in dealt.items() if i not in kept}
    dealt = [o for o in session.game.state.objects.values() if o.card_def is not None]
    return {o.name for o in dealt}, {o.name for o in dealt if o.zone not in (ZoneType.HAND, ZoneType.LIBRARY)}


@pytest.mark.parametrize("mode", ["hearthstone", "pokemon", "yugioh", "cats", "clankers", "depths", "finance", "minecraft", "scp"])
def test_two_computers_play_an_old_game_to_its_end_with_the_cards_of_its_decks(mode):
    dealt, played, won = set(), set(), 0
    for seed in range(60):
        session = match(mode, seed)
        won += session.winner_id is not None
        had, out = cards(session)
        dealt, played = dealt | had, played | out
        if seed > 6 and len(dealt - played) * 6 < len(dealt):
            break
    assert len(dealt - played) * 6 < len(dealt), f"never played: {sorted(dealt - played)}"
    assert won * 2 > seed + 1, "most have a winner"


def test_two_computers_play_the_old_magic_to_its_end():
    """Its cards are the table's, and tested there."""
    assert any([match("mtg", seed).winner_id for seed in range(2)])
