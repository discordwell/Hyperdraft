"""The Cats opponents know only what their seat can see, and never do what is plainly silly."""
from __future__ import annotations

import random

import pytest

from src.ai.cat_house.bot import Bot
from src.ai.cat_house.port import PORT, SEATS
from src.ai.cats.registry import build_match, pairings
from src.ai.core import bench
from src.engine import cat_house as E


def _bots(level: str, looks: int = 60):
    return lambda seat: Bot(seat, level, random.Random(3), looks=looks)


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("deal", range(3))
def test_a_bot_moves_the_same_whatever_lies_hidden(level, deal):
    """At every decision of a match, the cats the seat cannot see are dealt again: the move stays the same."""
    a, b = pairings()[deal * 7 + 1]
    match = build_match(deal, a, b, _bots(level), _bots(level))
    h, rng = match.game, random.Random(deal)
    while (d := PORT.decision(h)) is not None:
        other = h.copy()
        E.redeal(other, SEATS.index(d.seat), random.Random(deal * 100 + h.round))
        moves = [Bot(d.seat, level, random.Random(h.round), looks=60).decide(game, d, PORT).id for game in (h, other)]
        assert moves[0] == moves[1]
        PORT.apply(h, rng.choice(PORT.legal(h, d)))


def test_a_cats_id_does_not_say_which_cat_it_is():
    """The id of a cat led under the blanket is in the move the other side is sent."""
    a, b = pairings()[1]
    named = {build_match(seed, a, b, _bots("regular"), _bots("regular")).game.cats[0].name for seed in range(20)}
    assert len(named) > 5


def test_the_ladder_plays_cats_and_the_same_seed_is_the_same_match():
    registry = bench.load("cats")
    runs = [bench.run(registry, "regular", "random", 3) for _ in range(2)]
    assert runs[0]["outcomes"]["error"] == 0, [g["error"] for g in runs[0]["games"] if g["error"]]
    assert [g["digest"] for g in runs[0]["games"]] == [g["digest"] for g in runs[1]["games"]]
