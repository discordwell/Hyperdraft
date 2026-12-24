"""Turns out of Hard's own matches: wins that lay on the table, blows in plain sight it left itself open to, Debt it carried round in a circle."""
from __future__ import annotations

import random
from dataclasses import replace

import pytest

from src.ai.finance import search, win
from src.ai.finance.judge import JUDGE
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.cards.finance.floor import deck
from src.engine import finance_core as C

from .table import at, do, table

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


def test_hard_does_not_carry_a_debt_round_in_a_circle():
    """A critic's match (2026-12-24): on a busy machine it repaid 2 on one Lone Wolf, played Fox, borrowed 1 on him again and
    repaid 1 on his twin, twice. Then the 2 lay on the other of two equal Wolves."""
    f = table([("Hummingbird", 3), ("Lone Wolf", 2), ("Lone Wolf", 2), "Hare", "Hare"], ["Day Trader", "Landlord"], ["Ticker", "Bluff", "Fox"], 4,
              capital=(33, 19), tape=[1, 3, 1, 2],
              library=["Stock Split", "Short Sale", "Umbrella", "Cheetah", "Hot Tip", "After Hours", "Overdraft", "Hummingbird", "Grasshopper", "Pump and Dump", "Ticker", "Fox"],
              their_library=["Golden Goose", "Cash Cow", "Forced Sale", "Fat Cat", "Dividend", "Monopoly", "Trust Fund", "Elephant", "Squirrel", "Hawk", "Crash", "Hot Tip"])
    f.fought = at(f, "Hummingbird").spent = at(f, "Lone Wolf").spent = at(f, "Lone Wolf", nth=1).spent = True
    f.seats[0].cash_most, them = 3, f.seats[1]
    them.hand = [them.library.pop() for _ in range(5)]
    for seed in range(12):
        g, mind, stood, repaid = f.copy(), Mind(0, HARD, random.Random(seed)), [], set()
        while (move := mind.move(g, lambda: True)) != ("end",):
            stood.append(win.look(g, 0))
            repaid |= {move[1]} if move[0] == "repay" else set()
            assert not (move[0] == "borrow" and move[1] in repaid)
            assert C.apply(g, move) is None
            assert win.look(g, 0) not in stood


def test_a_line_leaves_out_the_debt_that_is_only_carried_from_one_trader_to_another():
    f = table([("Fat Cat", 1), "Day Trader", ("Fox", 2)], ["Landlord"], ["Hare"], 1, tape=[1, 1, 1, 1])
    cat, trader, fox = [at(f, name).id for name in ("Fat Cat", "Day Trader", "Fox")]
    hare = f.seats[0].hand[0][0]
    line = search.made(f, ((("play", hare, ()),), (("borrow", trader, 1),), (("repay", fox, 1),)), 0, JUDGE)
    assert search.plain(f, line, 0, JUDGE).moves == ((("play", hare, ()),),)
    line = search.made(f, ((("repay", cat, 1),), (("borrow", trader, 1),), (("play", hare, ()),)), 0, JUDGE)
    assert search.plain(f, line, 0, JUDGE).moves == ((("play", hare, ()),),)


def test_hard_sees_the_win_that_comes_with_the_bell():
    """The same evening: Zombie Company is back for one day with 9 Debt, which they pay when it dies as the turn ends, and Default
    on Night Owl takes the 7 before it. Once the attack was over, nothing that falls by itself was counted any more."""
    f = table([("Night Owl", 5)], ["Whale"], ["Default", "Lemmings"], 8, capital=(20, 14), discard=["Zombie Company"])
    f.seats[0].hand.append(("s9c98", C.CARDS["Dead Cat Bounce"]))
    do(f, "play", "Dead Cat Bounce", "Zombie Company")
    f.indebt(at(f, "Zombie Company"), 9)
    f.fought = at(f, "Zombie Company").spent = True
    assert win.winning(f, 0, 8000) is not None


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
