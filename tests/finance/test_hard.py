"""Two turns out of Hard's own matches of 2026-12-22: a win that lay on the table, and a blow in plain sight it left itself open to."""
from __future__ import annotations

import random
from dataclasses import replace

import pytest

from src.ai.finance import win
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.cards.finance.floor import deck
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


def test_hard_wins_with_the_blow_it_has_and_not_by_the_empty_library_after_it():
    """Both win, and it ended its turn with the blow standing there (a critic saw Hard do so in Nine Fires, 2026-12-24)."""
    f = table(["Hummingbird"], [("Stag", 6), ("Dove", 1), ("Golden Calf", 1), "Too Big to Fail"], ["Bluff", "Cheetah"], 4,
              capital=(14, 4), tape=[3, 1, 0, 1])
    at(f, "Stag").spent = at(f, "Dove").spent = True
    f.seats[1].library = []
    assert win.winning(f, 0, 8000)[-1][-1] == ("fight",)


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


@pytest.mark.parametrize("seed, mine, theirs", [(2, "Bear Raid", "Old Money"), (4, "Quick Money", "The Deep End"), (5, "Vulture Fund", "Bull Run")])
def test_hard_with_no_time_plays_its_turn_to_the_end(seed, mine, theirs):
    """On a busy machine the clock is late before Hard has looked at anything. It made one move and ended the turn there, with
    Cash, cards and Traders that could attack (2026-12-24): it ends where Regular too finds nothing more to do."""
    f = C.new_floor(seed, (deck(mine), deck(theirs)))
    players = [Mind(seat, LEVELS["regular"], random.Random(seed + seat)) for seat in (0, 1)]
    while not (f.turn >= 9 and f.phase == "main" and f.ask is None):
        assert C.apply(f, players[C.to_move(f)].move(f)) is None
    me, turn, hard, made = f.active, f.turn, Mind(f.active, LEVELS["hard"], random.Random(seed)), 0
    while f.winner is None and f.turn == turn:
        if C.to_move(f) != me:
            answer_block(f)
            continue
        move = hard.move(f, lambda: True)
        if move == ("end",):
            assert Mind(me, LEVELS["regular"], random.Random(seed)).move(f) == move
        assert C.apply(f, move) is None
        made += 1
    assert made > 2


def test_hard_remembers_what_a_face_down_order_did_not_wake_to():
    """They let an attack come and nothing sprang, so what lies there waits for no attack: Hard went on fearing Riptide from it."""
    f = table(["Charging Bull", "Hare"], ["Dove"], cash=0, hidden=["Tripwire"], their_library=["Riptide", "Poison Pill", "Piranhas"] * 3)
    mind, move = Mind(0, HARD, random.Random(3)), None
    while move != ("fight",):
        move = mind.move(f)
        assert C.apply(f, move) is None
    if C.to_move(f) == 1:
        answer_block(f)
    mind.move(f)
    waits = {mind._world(f).seats[1].hidden[0].card.springs for _ in range(40)}
    assert waits == {"comes", "borrow"}
