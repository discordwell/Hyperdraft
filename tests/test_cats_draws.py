"""Two runs of one seeded Cats game in one process play the same game.

Regression: the old engine's ``_process_cats_effect_events`` kept a game-long
set of ``id(ev)`` values and skipped any DRAW whose address was in it; CPython
reuses a freed event's address, so a later draw was dropped with no error
(CATS-1's report). The core keeps no such set; this replays 200 server games.

The served Hard stops a decision at the server's wall ceiling (``hard.SERVER_CEILING_S``), so on a host slow
enough to reach it a Hard game does not replay (the suite box at 900 MHz: 4 of 200 games). The draws are this
test's subject, so it turns the ceiling off.
"""

from __future__ import annotations

import asyncio

from src.ai.cats import hard
from tests.test_cats_softlock import GAMES, _play_game


def test_200_human_vs_bot_games_replay_identically_in_one_process(monkeypatch):
    """The second pass starts from a different heap, which is what exposed a reused address."""
    monkeypatch.setattr(hard, "SERVER_CEILING_S", None)

    async def _run():
        return [(await _play_game(seed))["digest"] for seed in range(GAMES)]

    first = asyncio.run(_run())
    second = asyncio.run(_run())
    differ = [seed for seed, (a, b) in enumerate(zip(first, second)) if a != b]
    assert not differ, f"{len(differ)} of {GAMES} seeds replayed differently: {differ[:10]}"
