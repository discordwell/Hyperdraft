"""The legacy Cats bot's Easy tier draws from the game's own numbers, so a seeded game replays (CATS-7)."""
from __future__ import annotations

import random

from src.ai.cats_adapter import CatsAIAdapter
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C


def easy_game(seed: int) -> dict:
    decks = list(CATS_DECKS.values())
    state = C.new_game((decks[2], decks[3]), seed)
    bots = (CatsAIAdapter("easy", seat=0), CatsAIAdapter("easy", seat=1))
    while (turn := C.to_move(state)) is not None:
        step = C.apply(state, bots[turn[0]].choose(state))
        assert step.ok, step.reason
        state = step.state
    return C.to_json(state)


def test_an_easy_game_replays_whatever_the_global_random_holds():
    # Easy drew from the global `random`, so a paired run against it replayed only if the caller seeded that stream.
    random.seed(1)
    first = easy_game(11)
    random.seed(2)
    second = easy_game(11)
    assert first == second
    assert easy_game(12) != first  # the game's own seed still moves it
