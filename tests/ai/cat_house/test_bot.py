"""The Cats opponents know only what their seat can see, and never do what is plainly silly."""
from __future__ import annotations

import random

import pytest

from src.ai.cat_house.bot import Bot
from src.ai.cat_house.port import PORT, SEATS
from src.ai.cat_house.registry import build_match, pairings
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
