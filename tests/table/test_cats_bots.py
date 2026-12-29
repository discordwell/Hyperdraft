"""The computer at the table of Cats. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import random
from dataclasses import replace

from src.ai.cat_house.bot import Bot, one_trick_ahead
from src.ai.cat_house.port import PORT, cat_id
from src.cards.cats.house import CATS, DECKS
from src.engine import cat_house as E
from src.table.game import Setup
from src.table.match import Match
from tests.table.cats_house import PLACE, Table


# 24, critic-12a, round 4 of match 2fafdea2d6c94922: Hard led The Penumbra Twin, whom nothing in the hand it sees can beat, for its own sick bowl, 2 points
# down for sure, where the sunbeam brings 4.
def test_hard_does_not_give_points_away_that_cost_it_nothing(monkeypatch):
    then = {"snuggles": "twin", "tufts": "dinners"}  # who lay in the deck's list where these lie since 29 December
    monkeypatch.setitem(DECKS, "Shadow Cats", replace(DECKS["Shadow Cats"], cats=tuple(CATS[then.get(c.key, c.key)] for c in DECKS["Shadow Cats"].cats)))
    log = ["lead:p1c10:bowl", "answer:p2c08", "lead:p2c10:sunbeam", "answer:p1c01", "lead:p1c00:bowl", "answer:p2c09"]
    match = Match.replay("sick bowl", Setup(game="cats", decks=("Naptime Denial", "Shadow Cats"), you=0, level="hard", seed=962438848), log)
    h = match.now.game
    twin = next(c for c in h.hand[1] if h.cats[c].key == "twin")
    assert E.to_move(h) == 1 and E.sick(h, 1) and {h.cats[c].key for c in h.hand[0]} == {"shadowloaf", "earl", "mayhem"}
    for seed in range(2):
        assert Bot("p2", "hard", random.Random(seed)).decide(h.copy(), PORT.decision(h), PORT).id == f"lead:{cat_id(twin)}:sunbeam"


# The wiki's answer (24): the computer wastes no big cat on a small one, it answers with the smallest that wins.
def test_the_computer_answers_with_the_smallest_cat_that_wins():
    for place in PLACE:
        t = Table("sneaky:1 sneaky:0", "sneaky:12 sneaky:3 sneaky:0").lead("sneaky:1", place)
        assert t.h.cats[one_trick_ahead(t.h, 1, random.Random(1)) >> 2].number == 3
