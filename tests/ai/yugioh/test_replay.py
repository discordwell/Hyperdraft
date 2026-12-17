"""One seed gives one Yu-Gi-Oh! game (PLAN §1.10's first tests, §5's id row).

The deal and the coin flip draw from the game's own RNG (``state.rng_seed``), never the global ``random``.
"""
from __future__ import annotations

import random

from tests.ai.yugioh.deal import deal, dealt


def test_one_seed_deals_one_game_whatever_the_global_random_holds():
    """Two deals with ``state.rng_seed = 7``, the global ``random`` seeded 1 and then 2, give the same hands,
    libraries and first player."""
    runs = []
    for global_seed in (1, 2):
        random.seed(global_seed)
        runs.append(dealt(deal(7)))
    assert runs[0] == runs[1]
