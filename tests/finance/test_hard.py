"""Two turns out of Hard's own matches of 2026-12-22: a win that lay on the table, and a blow in plain sight it left itself open to."""
from __future__ import annotations

import random
from dataclasses import replace

from src.ai.finance import win
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.engine import finance_core as C

from .table import at, table

HARD = replace(LEVELS["hard"], tries=16)


def _turn(f: C.Floor, seed: int = 3) -> C.Floor:
    """Seat 0 plays its turn as Hard does; the other blocks as it should."""
    mind, turn = Mind(0, HARD, random.Random(seed)), f.turn
    while f.winner is None and f.turn == turn:
        if C.to_move(f) == 0:
            assert C.apply(f, mind.move(f)) is None
        else:
            answer_block(f)
    return f


def test_hard_takes_the_win_on_the_table():
    """They have 4 Capital and one Trader that can block. Bluff keeps it from blocking, and Cheetah is Fast. Hard sent
    the Hummingbird alone, for 3."""
    f = table(["Hummingbird"], [("Stag", 6), ("Dove", 1), ("Golden Calf", 1), "Too Big to Fail"], ["Bluff", "Cheetah"], 4,
              capital=(14, 4), tape=[3, 1, 0, 1])
    at(f, "Stag").spent = at(f, "Dove").spent = True
    assert all([_turn(f.copy(), seed).winner == 0 for seed in range(8)])


def test_hard_stays_home_where_the_blow_that_kills_it_is_in_sight():
    """Their Elephant tramples for 12 and Hard has 9 Capital: whoever it sends cannot stand in the way. It sent the Vulture."""
    f = table(["Vulture", "Zombie Company", "Estate Sale", "Estate Sale"], ["Landlord", "Landlord", "Elephant", "Trust Fund", "Monopoly"],
              ["Night Owl", "Short Sale", "Chapter Eleven", "Crash", "Night Owl", "Chapter Eleven", "Crash", "Phoenix", "Short Sale"], 5,
              capital=(9, 32), tape=[2, 3, 0, 1])
    f.grow(at(f, "Vulture"), 9, 9)
    f.grow(at(f, "Elephant"), 4, 4)
    at(f, "Elephant").spent = True
    f = _turn(f)
    assert f.winner is None and win.winning(f, 1, 8000) is None
