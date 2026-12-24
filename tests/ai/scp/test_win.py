"""What Hard sees on the table: a win nothing can stop, and a loss that lies in plain sight. Each position is from a match."""
from __future__ import annotations

import itertools
import random
from typing import Any

import pytest

from src.ai.scp.bot import Bot
from src.ai.scp.port import SEATS
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES, Card, Site


# The decks as they were in these matches: the served ones change, a position does not.
LISTS = {
    "nightshift": dict(colony=4, mold=3, knife=3, static=1, moon=1, lattice=3, labyrinth=3, hallway=1, desk=1, intake=2, curfew=1, broadcast=2,
                       directive=2, drill=1, coverstory=2),
    "secondchance": dict(patient=3, heaven=2, clockwork=2, rain=1, vending=1, mold=2, labyrinth=2, hallway=2, team=2, guillotine=1, zero=1,
                         janitor=1, auditor=1, ward=1, rewrite=3, coverstory=2, deepwell=1, drill=2),
    "blackfiles": dict(mirror=2, saint=2, knife=2, rain=1, static=1, vault=1, rook=2, lowalarm=2, siren=1, theater=2, desk=1, hallway=1, archivist=2,
                       theatre=1, broadcast=1, relocation=2, rotation=1, coverstory=1, answerbox=2, ghost=1, portrait=1),
    "serpent": dict(lucid=1, defector=2, sato=3, cross=1, noname=1, helix=1, motorcade=1, briefcase=1, borrowedlock=1, benefactor=1, van=1,
                    photograph=2, oracle=2, sideways=3, coldtrail=1, sprint=3, press=2, embassy=2, fire=1),
    "wreckers": dict(helix=3, cross=2, sato=3, motorcade=2, van=1, briefcase=1, safehouse=2, redstring=1, benefactor=1, fire=3, sprint=2, embassy=1,
                     press=1, photograph=1, oracle=2, bell=4),
    "corridor": dict(ocean=3, clockwork=1, saint=3, rain=2, vending=1, mold=1, zero=2, lastdoor=2, vault=1, lattice=1, hallway=2, team=2, choir=1,
                     theater=1, budget=2, anchor=1, coverstory=2, drill=2),
    "graves": dict(sato=3, cross=2, noname=2, defector=1, van=2, briefcase=1, borrowedlock=2, safehouse=2, redstring=1, press=2, sprint=2, sideways=2,
                   embassy=1, blackout=2, oracle=2, bell=2, coldtrail=1),
}


def dealt(deck: str) -> tuple[Card, list[Card]]:
    return DECKS[deck].boss, [C.BOOK[key] for key, n in LISTS[deck].items() for _ in range(n)]


def standing(guards: str, thieves: str, turn: int, score: tuple[int, int], money: tuple[int, int], hands: tuple[str, str], tables: tuple[str, str],
             gone: tuple[str, str], cells: dict[int, tuple[str, int, int, str]], runs: int = 0, office: str = "") -> Site:
    """A position at the start of a turn. A cell: its card ("": none), its heat, the turn it was laid in, its doors from the outside in ("*": closed);
    ``office``: the doors before that, outside the Front Desk. Everything laid has been seen; what is named nowhere is in the decks."""
    s = C.deal(dealt(guards), dealt(thieves), 1, FRONT)
    s.turn, s.seat, s.score, s.money, s.once, s.flags = turn, 1 - turn % 2, list(score), list(money), set(), {"runs": runs} if runs else {}
    s.acts = C.ACTIONS[s.seat]
    for side in (GUARDS, THIEVES):
        s.deck[side] += s.hand[side]
        s.hand[side] = []

    def take(side: int, key: str) -> int:
        c = next(c for c in s.deck[side] if s.cards[c].key == key)
        s.deck[side].remove(c)
        return c

    for side in (GUARDS, THIEVES):
        s.hand[side] = [take(side, k) for k in hands[side].split()]
        s.table[side] += [take(side, k) for k in tables[side].split()]
        s.gone[side] = [take(side, k) for k in gone[side].split()]
    for p, (card, heat, laid, doors) in cells.items():
        s.cells[p] = C.Cell(take(GUARDS, card) if card else -1, heat, [take(GUARDS, k.strip("*")) for k in doors.split()], laid)
        if card:
            s.seen.add(s.cells[p].card)
        s.shut |= {d for d, k in zip(s.cells[p].doors, doors.split()) if k.endswith("*")}
    s.cells[C.OFFICE].doors[:0] = more = [take(GUARDS, k) for k in office.split()]
    s.shut |= {*more, *s.cells[C.OFFICE].doors} if office else set()
    return s


def turn_of_hard(s: Site, seed: int, answer: tuple = ("leave",), clock: Any = None) -> Site:
    """The turn that is on, played to its end by Hard. The other side gives ``answer`` to every question it can."""
    me, turn, bot = s.seat, s.turn, Bot(SEATS[s.seat], "hard", random.Random(seed), tries=600)
    bot.clock = clock
    while s.over is None and s.turn == turn:
        s.do(bot.move(s) if s.to_move()[0] == me else answer if answer in s.moves() else s.moves()[-1])
    return s


@pytest.mark.parametrize("seed", range(3))
def test_the_thieves_take_a_monster_they_know_when_it_wins(seed):
    """At 8 of 9 with no money. They break into cell 1 and turn back, the Motorcade pays them 3, they come again and break the wall.
    Hard broke into the lie in cell 2 for those 3, no door closed before it, and it burned out (2026-12-22)."""
    s = standing("nightshift", "serpent", 14, (2, 8), (1, 0), ("directive drill knife mold", "cross lucid noname"), ("intake", "motorcade helix defector"),
                 ("lattice broadcast", "press sideways fire coldtrail oracle sprint photograph embassy"),
                 {1: ("static", 1, 13, "labyrinth labyrinth*"), 2: ("curfew", 4, 7, "lattice labyrinth lattice")})
    assert turn_of_hard(s, seed).over == (THIEVES, "stolen")


@pytest.mark.parametrize("seed", range(3))
def test_the_guards_burn_them_out_with_two_cards_when_one_is_not_enough(seed):
    """Two Amnestic Broadcasts, 1 money and four actions against two cards in hand (2026-12-22)."""
    s = standing("nightshift", "serpent", 7, (3, 1), (1, 1), ("curfew broadcast intake mold broadcast lattice", "sato photograph"),
                 ("", "defector briefcase borrowedlock"), ("drill directive", "oracle press embassy"), {}, runs=1)
    assert turn_of_hard(s, seed).over == (GUARDS, "burned out")


@pytest.mark.parametrize("seed", range(6))
def test_the_thieves_do_not_break_in_on_a_lie_they_know_would_burn_them_out(seed):
    """One action left and nothing much to do with it: Hard broke into cell 2, and the guards left its doors open (2026-12-22)."""
    s = standing("secondchance", "serpent", 18, (2, 3), (31, 26), ("rain patient mold drill heaven rewrite mold clockwork", "photograph press benefactor sideways motorcade"),
                 ("auditor ward janitor", "briefcase borrowedlock cross sato van"), ("deepwell", "lucid defector sideways coldtrail embassy oracle oracle"),
                 {1: ("team", 4, 7, "guillotine*"), 2: ("coverstory", 5, 3, "labyrinth team"), 3: ("rewrite", 3, 5, ""), 4: ("zero", 0, 9, "")})
    s.acts = 1
    assert turn_of_hard(s, seed).over is None


@pytest.mark.parametrize("seed", range(3))
def test_the_thieves_do_not_leave_a_monster_that_will_be_locked_up_for_the_win(seed):
    """The guards need 2 points, and the Clockwork Saint in sight is worth 3 and hot enough next turn. The Borrowed Lock
    is the way in; Hard kept it and went for the office (2026-12-22)."""
    s = standing("secondchance", "serpent", 10, (4, 0), (9, 1), ("clockwork guillotine rewrite rewrite rewrite", "defector defector borrowedlock van helix"),
                 ("", "cross sato lucid"), ("coverstory deepwell drill", "oracle sprint press photograph"), {4: ("clockwork", 4, 9, "labyrinth* team team*")})
    s = turn_of_hard(s, seed, ("close",))
    assert s.score[THIEVES] == 3 and s.cells[4].card < 0


def test_with_no_time_left_a_turn_is_still_played_to_its_best_end():
    """A machine so slow that the clock has run out before the first try (2026-12-24). So few tries leave a little to luck: in one of sixty they
    draw or take money with the last action, and lock it up a turn later."""
    def late() -> Any:
        return itertools.count(0, 100).__next__

    def locks(seed: int) -> bool:  # They lock up Moon in cell 1, which they have heated, with no action to spare.
        s = standing("nightshift", "serpent", 13, (0, 3), (6, 4), ("mold knife lattice drill", "sato oracle press"), ("intake", "helix cross"),
                     ("broadcast", "sprint"), {1: ("moon", 2, 9, "lattice* desk"), 2: ("curfew", 2, 9, "labyrinth")})
        s.cells[1].heat = s.need(s.cells[1].card, 1) - 2
        return turn_of_hard(s, seed, clock=late()).score[GUARDS] > 0

    def steals(seed: int) -> bool:  # They break into the cell with the monster in sight, and open it.
        s = standing("secondchance", "serpent", 10, (4, 0), (9, 1), ("clockwork guillotine rewrite rewrite rewrite", "defector defector borrowedlock van helix"),
                     ("", "cross sato lucid"), ("coverstory deepwell drill", "oracle sprint press photograph"), {4: ("clockwork", 4, 9, "labyrinth* team team*")})
        return turn_of_hard(s, seed, ("close",), late()).score[THIEVES] == 3

    def leaves_it(seed: int) -> bool:  # They have one action, two cards in hand and a lie they know would burn them out.
        s = standing("secondchance", "serpent", 18, (2, 3), (31, 26), ("rain patient mold drill heaven rewrite mold clockwork", "photograph press benefactor sideways motorcade"),
                     ("auditor ward janitor", "briefcase borrowedlock cross sato van"), ("deepwell", "lucid defector sideways coldtrail embassy oracle oracle"),
                     {1: ("team", 4, 7, "guillotine*"), 2: ("coverstory", 5, 3, "labyrinth team"), 3: ("rewrite", 3, 5, ""), 4: ("zero", 0, 9, "")})
        s.acts = 1
        return turn_of_hard(s, seed, clock=late()).over is None

    assert all(map(leaves_it, range(3))) and sum(map(locks, range(4))) >= 3 and sum(map(steals, range(4))) >= 3


@pytest.mark.parametrize("seed", range(4))
def test_the_guards_put_a_door_before_the_office_that_is_walked_into(seed):
    """Four cards laid and all of them seen, and the thieves come past the Front Desk and one alarm turn after turn. Hard put its doors before
    those cells, six turns running, and lost to what was taken out of its hand (2026-12-24)."""
    s = standing("blackfiles", "serpent", 21, (2, 6), (9, 5), ("answerbox mirror mirror saint vault", "photograph helix sato sprint"), ("", "lucid cross sato"),
                 ("rain archivist archivist relocation broadcast rotation", "press noname benefactor fire embassy briefcase oracle motorcade defector"),
                 {1: ("coverstory", 3, 5, "theater desk rook*"), 2: ("portrait", 0, 19, "hallway* lowalarm*"), 3: ("answerbox", 3, 13, ""), 4: ("ghost", 3, 5, "rook")},
                 runs=1, office="lowalarm")
    s.acts = 2
    assert len(turn_of_hard(s, seed).cells[C.OFFICE].doors) == 3


@pytest.mark.parametrize("seed", range(4))
def test_the_guards_lay_no_bare_monster_that_would_win_it_for_the_thieves(seed):
    """Two points from the end they laid a monster worth two without a door, beside another one, and lost it in the next turn (critic, 2026-12-24)."""
    s = standing("secondchance", "wreckers", 7, (1, 7), (10, 2), ("deepwell heaven labyrinth ward patient", "helix"), ("", "cross motorcade sato"),
                 ("hallway", "oracle sato fire sprint cross sprint embassy"), {1: ("", 0, 5, "team* guillotine*")})
    s = turn_of_hard(s, seed)
    assert all(cell.doors or cell.card < 0 or s.cards[cell.card].kind != C.MONSTER for cell in s.cells)


@pytest.mark.parametrize("since, did, within", [(0.0, "", 0.6), (2.0, "lay", 1.4), (2.0, "gain", 0.6)])
def test_the_first_thing_of_a_turn_is_soon_decided(since, did, within):
    """Two seconds went by before anything was seen of a turn of theirs (critic, 2026-12-24). What follows may take as long as the thing before it is seen."""
    s = standing("nightshift", "serpent", 13, (0, 3), (6, 4), ("mold knife lattice drill", "sato oracle press"), ("intake", "helix cross"),
                 ("broadcast", "sprint"), {2: ("curfew", 2, 9, "labyrinth")})
    now = [since]

    def clock() -> float:  # it goes on by a hundredth whenever it is looked at, and it is looked at before every deal that is tried
        now[0] += .01
        return now[0]

    bot = Bot("guards", "hard", random.Random(1))
    bot.clock, bot.did = clock, did
    assert bot.move(s) in s.moves() and now[0] - since < within
