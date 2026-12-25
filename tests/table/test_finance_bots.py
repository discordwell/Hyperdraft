"""Turns out of the computer's own matches of Finance: wins that lay on the table, blows in plain sight it left itself open to, turns that did not end.
Above each test: what was seen, and when (December 2026)."""
from __future__ import annotations

import random
from dataclasses import replace

import pytest

from src.ai.finance import win
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.cards.finance.floor import deck
from src.engine import finance_core as C
from tests.table.finance_floor import at, go, table

LEVEL = {"regular": LEVELS["regular"], "hard": replace(LEVELS["hard"], tries=16)}


def turn(f: C.Floor, seed: int = 3, level: str = "hard") -> C.Floor:
    """Seat 0 plays its turn; the other blocks as it should."""
    f, mind, now = f.copy(), Mind(0, LEVEL[level], random.Random(seed)), f.turn
    while f.winner is None and f.turn == now:
        if C.to_move(f) == 0:
            assert C.apply(f, mind.move(f)) is None
        else:
            answer_block(f)
    return f


# 22: they have 4 Capital and one Trader that can block. Bluff keeps it from blocking, and Cheetah is Fast. Hard sent the Hummingbird alone, for 3.
# 24: where the empty library would win it as well, it wins with the blow it has.
def test_hard_takes_the_win_on_the_table():
    f = table(["Hummingbird"], [("Stag", 6), ("Dove", 1), ("Golden Calf", 1), "Too Big to Fail"], ["Bluff", "Cheetah"], 4, capital=(14, 4), tape=[3, 1, 0, 1])
    at(f, "Stag").spent = at(f, "Dove").spent = True
    assert all(turn(f, seed).winner == 0 for seed in range(3))
    f.seats[1].library = []
    assert win.winning(f, 0, 8000)[-1][-1] == ("fight",)


# 24: Zombie Company is back for one day with 9 Debt, which they pay when it dies as the turn ends, and Default on Night Owl takes the 7 before it. Once the
# attack was over, nothing that falls by itself was counted any more.
def test_hard_sees_the_win_that_comes_with_the_bell():
    f = table([("Night Owl", 5)], ["Whale"], ["Default", "Lemmings", "Dead Cat Bounce"], 10, capital=(20, 14), discard=["Zombie Company"])
    go(f, ("play", "Dead Cat Bounce", "Zombie Company"))
    f.indebt(at(f, "Zombie Company"), 9)
    f.fought = at(f, "Zombie Company").spent = True
    assert win.winning(f, 0, 8000) is not None


# 24: their face-down order had let an attack go by, so it waits for none, and Hard went on fearing Riptide from it. Stag owes 3: sent back to the hand he costs
# them, and Hard keeps him at home from an order it knows nothing of.
def test_hard_no_longer_fears_for_an_attack_what_has_let_one_go_by():
    lies = lambda debt, theirs: table([("Stag", debt)], ["Dove"], cash=0, capital=(8, 20), tape=[0, 0, 0, 1], hidden=["Tripwire"], their_library=[theirs] * 9)
    for seed in range(3):
        fears, knows = (Mind(0, LEVEL["hard"], random.Random(seed)) for _ in range(2))
        assert fears.move(lies(3, "Riptide")) == ("end",)
        f = lies(0, "Day Trader")
        while not f.fought:
            assert C.apply(f, knows.move(f)) is None
        answer_block(f)
        knows.move(f)
        assert knows.move(lies(3, "Riptide"))[0] == "send"


# 23: their Elephant tramples for 12 and Hard has 9 Capital: whoever it sends cannot stand in the way. It sent the Vulture.
def test_hard_stays_home_where_the_blow_that_kills_it_is_in_sight():
    f = table(["Vulture", "Zombie Company", "Estate Sale", "Estate Sale"], ["Landlord", "Landlord", "Elephant", "Trust Fund", "Monopoly"],
              ["Night Owl", "Short Sale", "Chapter Eleven", "Crash", "Night Owl", "Chapter Eleven", "Crash", "Phoenix", "Short Sale"], 5, capital=(9, 32), tape=[2, 3, 0, 1])
    f.grow(at(f, "Vulture"), 9, 9)
    f.grow(at(f, "Elephant"), 4, 4)
    at(f, "Elephant").spent = True
    f = turn(f)
    assert f.winner is None and win.winning(f, 1, 8000) is None


# 24: on a busy machine the clock is late before Hard has looked at anything. It made one move and ended the turn there, with Cash, cards and Traders that
# could attack: it ends where Regular too finds nothing more to do.
def test_hard_with_no_time_plays_its_turn_to_the_end():
    f = C.new_floor(2, (deck("Bear Raid"), deck("Old Money")))
    players = [Mind(seat, LEVELS["regular"], random.Random(2 + seat)) for seat in (0, 1)]
    while not (f.turn >= 9 and f.phase == "main" and f.ask is None):
        assert C.apply(f, players[C.to_move(f)].move(f)) is None
    me, now, hard, made = f.active, f.turn, Mind(f.active, LEVELS["hard"], random.Random(2)), 0
    while f.winner is None and f.turn == now:
        if C.to_move(f) != me:
            answer_block(f)
            continue
        move = hard.move(f, lambda: True)
        assert move != ("end",) or Mind(me, LEVELS["regular"], random.Random(2)).move(f) == move
        assert C.apply(f, move) is None
        made += 1
    assert made > 2


# 24, a critic's match: on a busy machine it repaid 2 on one Lone Wolf, played Fox, borrowed 1 on him again and repaid 1 on his twin, twice.
def test_hard_does_not_carry_a_debt_round_in_a_circle():
    f = table([("Hummingbird", 3), ("Lone Wolf", 2), ("Lone Wolf", 2), "Hare", "Hare"], ["Day Trader", "Landlord"], ["Ticker", "Bluff", "Fox"], 4, capital=(33, 19), tape=[1, 3, 1, 2],
              library=["Stock Split", "Short Sale", "Umbrella", "Cheetah", "Hot Tip", "After Hours", "Overdraft", "Hummingbird", "Grasshopper", "Pump and Dump", "Ticker", "Fox"],
              their_library=["Golden Goose", "Cash Cow", "Forced Sale", "Fat Cat", "Dividend", "Monopoly", "Trust Fund", "Elephant", "Squirrel", "Hawk", "Crash", "Hot Tip"])
    f.fought = at(f, "Hummingbird").spent = at(f, "Lone Wolf").spent = at(f, "Lone Wolf", nth=1).spent = True
    f.seats[0].cash_most, them = 3, f.seats[1]
    them.hand = [them.library.pop() for _ in range(5)]
    for seed in range(12):
        g, mind, stood, repaid = f.copy(), Mind(0, LEVEL["hard"], random.Random(seed)), [], set()
        while (move := mind.move(g, lambda: True)) != ("end",):
            stood.append(win.look(g, 0))
            repaid |= {move[1]} if move[0] == "repay" else set()
            assert not (move[0] == "borrow" and move[1] in repaid)
            assert C.apply(g, move) is None
            assert win.look(g, 0) not in stood


# 22: Hard laid a second Compound Interest that could never do anything; the same held for a second Too Big to Fail.
@pytest.mark.parametrize("level", ["regular", "hard"])
def test_the_bot_keeps_a_second_card_that_would_do_nothing_beside_the_first(level):
    f = table(["Too Big to Fail", "Fox"], ["Hedgehog"], ["Too Big to Fail"], cash=2)
    f.seats[0].fixtures[0].new = False
    assert len(turn(f, level=level).seats[0].fixtures) == 1


# 23: a Groundhog of the computer made the cheap day dear on which it had 3 Debt.
def test_a_bot_that_owes_takes_the_cheaper_tomorrow():
    for level, tape in (("regular", [3, 0, 1, 1]), ("regular", [0, 3, 1, 1]), ("hard", [3, 0, 1, 1])):
        f = table([("Elephant", 2), ("Landlord", 1)], hand=["Groundhog"], tape=tape, cash=2)
        for p in f.seats[0].floor:
            p.new, p.fresh = True, p.debt
        f = turn(f, level=level)
        assert at(f, "Groundhog") is not None and f.tape[2] == 0, (level, tape)


# 23: Regular laid Hyena and Hedgehog, as far as it had looked, and ended its turn there with the win on the table: the Zombie Company takes 6 Debt and dies in
# its attack, they pay that Debt, and 2 more for the Hyena.
def test_regular_goes_on_with_its_turn_where_its_first_look_ended():
    f = table(["Zombie Company", "Estate Sale"], ["Pilot Fish", ("Crocodile", 2), "Whale"], ["Crash", "Hedgehog", "Estate Sale", "Hyena", "Crash"], 5, capital=(6, 8), tape=[2, 0, 1, 2])
    at(f, "Crocodile").spent = True
    assert sum(turn(f, seed, "regular").winner == 0 for seed in range(6)) >= 4


# And its turns do come to an end, with a deck of many small steps.
def test_a_turn_of_regular_comes_to_an_end():
    f, minds, moves = C.new_floor(0, (deck("Quick Money"), deck("Vulture Fund"))), [Mind(i, LEVELS["regular"], random.Random(i)) for i in (0, 1)], {}
    while f.winner is None:
        assert C.apply(f, minds[C.to_move(f)].move(f)) is None
        moves[f.turn] = moves.get(f.turn, 0) + 1
        assert moves[f.turn] < 80
