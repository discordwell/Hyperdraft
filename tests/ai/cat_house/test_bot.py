"""The Cats opponents know only what their seat can see, and never do what is plainly silly."""
from __future__ import annotations

import random

import pytest

from src.ai.cat_house.bot import Bot
from src.ai.cat_house.port import PORT, SEATS, cat_id
from src.ai.cats.registry import build_match, pairings
from src.ai.core import bench
from src.engine import cat_house as E
from src.table.game import Setup
from src.table.match import Match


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


def test_hard_does_not_give_points_away_that_cost_it_nothing():
    """It led The Penumbra Twin, whom nothing in the hand it sees can beat, for its own sick bowl, 2 points down for sure, where
    the sunbeam brings 4 (critic-12a, 24 December 2026, round 4 of match 2fafdea2d6c94922). Ending its looks at random, it did
    so 3 times of 12; the bowl loses 7 matches of 100 more than the sunbeam from there, and the couch 24."""
    log = ["lead:p1c10:bowl", "answer:p2c08", "lead:p2c10:sunbeam", "answer:p1c01", "lead:p1c00:bowl", "answer:p2c09"]
    match = Match.replay("sick bowl", Setup(game="cats", decks=("Naptime Denial", "Shadow Cats"), you=0, level="hard", seed=962438848), log)
    h = match.now.game
    twin = next(c for c in h.hand[1] if h.cats[c].key == "twin")
    assert E.to_move(h) == 1 and E.sick(h, 1) and {h.cats[c].key for c in h.hand[0]} == {"shadowloaf", "earl", "mayhem"}
    decision = PORT.decision(h)
    for seed in range(5):
        lead = Bot("p2", "hard", random.Random(seed)).decide(h.copy(), decision, PORT)
        assert lead.id == f"lead:{cat_id(twin)}:sunbeam"
