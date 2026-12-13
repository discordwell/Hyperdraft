"""The shared engine's random draws come from the game's own RNG, never from the global `random`.

`turn_state._get_rng(state)` is that RNG: `random.Random(state.rng_seed)`, or, with
no seed, one seeded by a single draw from the global `random` the first time the
state needs it.
"""
from __future__ import annotations

import random

from src.engine.turn_state import _get_rng
from src.engine.types import GameState


def _ten_draws_after_global_seed(global_seed: int) -> list[float]:
    random.seed(global_seed)
    state = GameState()
    return [_get_rng(state).random() for _ in range(10)]


def test_an_unseeded_state_follows_the_global_seed_at_first_use():
    saved = random.getstate()
    try:
        first = _ten_draws_after_global_seed(11)
        again = _ten_draws_after_global_seed(11)
        other = _ten_draws_after_global_seed(12)

        random.seed(11)
        state = GameState()
        rng = _get_rng(state)
        head = [rng.random() for _ in range(5)]
        random.seed(99)
        random.random()
        tail = [_get_rng(state).random() for _ in range(5)]
    finally:
        random.setstate(saved)

    assert first == again
    assert first != other
    assert head + tail == first


def test_a_seeded_state_ignores_the_global_seed():
    saved = random.getstate()
    try:
        draws = []
        for global_seed in (1, 2):
            random.seed(global_seed)
            state = GameState()
            state.rng_seed = 5
            draws.append([_get_rng(state).random() for _ in range(10)])
    finally:
        random.setstate(saved)

    reference = random.Random(5)
    assert draws[0] == draws[1] == [reference.random() for _ in range(10)]
