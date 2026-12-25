"""The computer's players of SCP. Each position is from a match in which one of them threw it away, or looked foolish (December 2026)."""
from __future__ import annotations

import itertools
import random
from typing import Any

import pytest

from src.ai.scp import quick, registry
from src.ai.scp.bot import Bot, choices
from src.ai.scp.port import PORT, SEATS, redeal
from src.cards.scp.site import CREWS, DECKS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, THIEVES, Card, Site
from tests.table.scp_site import FIVE, At, pass_turn, site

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


def take(s: Site, side: int, key: str) -> int:
    """A card out of a deck."""
    c = next(c for c in s.deck[side] if s.cards[c].key == key)
    s.deck[side].remove(c)
    return c


def standing(guards: str, thieves: str, turn: int, score: tuple[int, int], money: tuple[int, int], hands: tuple[str, str], tables: tuple[str, str],
             gone: tuple[str, str], cells: dict[int, tuple[str, int, int, str]], runs: int = 0, office: str = "", won: tuple[str, str] = ("", "")) -> Site:
    """A position at the start of a turn. A cell: its card ("": none), its heat, the turn it was laid in, its doors from the outside in ("*": closed);
    ``office``: the doors before that, outside the Front Desk. Everything laid has been seen; what is named nowhere is in the decks."""
    s = C.deal(dealt(guards), dealt(thieves), 1, FRONT)
    s.turn, s.seat, s.score, s.money, s.once, s.flags = turn, 1 - turn % 2, list(score), list(money), set(), {"runs": runs} if runs else {}
    s.acts = C.ACTIONS[s.seat]
    for side in (GUARDS, THIEVES):
        s.deck[side] += s.hand[side]
        s.hand[side] = [take(s, side, k) for k in hands[side].split()]
        s.table[side] += [take(s, side, k) for k in tables[side].split()]
        s.gone[side] = [take(s, side, k) for k in gone[side].split()]
    for p, (card, heat, laid, doors) in cells.items():
        s.cells[p] = C.Cell(take(s, GUARDS, card) if card else -1, heat, [take(s, GUARDS, k.strip("*")) for k in doors.split()], laid)
        if card:
            s.seen.add(s.cells[p].card)
        s.shut |= {d for d, k in zip(s.cells[p].doors, doors.split()) if k.endswith("*")}
    s.cells[OFFICE].doors[:0] = more = [take(s, GUARDS, k) for k in office.split()]
    s.shut |= {*more, *s.cells[OFFICE].doors} if office else set()
    for side in (GUARDS, THIEVES):
        for key in won[side].split():
            s.score_up(side, take(s, GUARDS, key))
    return s


def turn_of_hard(s: Site, seed: int = 0, answer: tuple = ("leave",), clock: Any = None) -> Site:
    """The turn that is on, played to its end by Hard. The other side gives ``answer`` to every question it can."""
    me, turn, bot = s.seat, s.turn, Bot(SEATS[s.seat], "hard", random.Random(seed), tries=600)
    bot.clock = clock
    while s.over is None and s.turn == turn:
        s.do(bot.move(s) if s.to_move()[0] == me else answer if answer in s.moves() else s.moves()[-1])
    return s


def clockwork_in_sight() -> Site:
    """The guards need 2 points; the Clockwork Saint in cell 4 is worth 3 and hot enough next turn. The thieves' Borrowed Lock is the way in."""
    return standing("secondchance", "serpent", 10, (4, 0), (9, 1), ("clockwork guillotine rewrite rewrite rewrite", "defector defector borrowedlock van helix"),
                    ("", "cross sato lucid"), ("coverstory deepwell drill", "oracle sprint press photograph"), {4: ("clockwork", 4, 9, "labyrinth* team team*")})


def a_lie_that_ends_it() -> Site:
    """One action left, two cards in hand, and in cell 2 a lie they know, which burns six."""
    s = standing("secondchance", "serpent", 18, (2, 3), (31, 26), ("rain patient mold drill heaven rewrite mold clockwork", "photograph press benefactor sideways motorcade"),
                 ("auditor ward janitor", "briefcase borrowedlock cross sato van"), ("deepwell", "lucid defector sideways coldtrail embassy oracle oracle"),
                 {1: ("team", 4, 7, "guillotine*"), 2: ("coverstory", 5, 3, "labyrinth team"), 3: ("rewrite", 3, 5, ""), 4: ("zero", 0, 9, "")})
    s.acts = 1
    return s


# --- Hard, with the end of the match in sight ----------------------------------------------------------------------------------------------


# 22: at 8 of 9 it broke into a lie for three money and burned out; it had two cards that burn and played one; it heated another card, turns on end, with the
# winning monster hot; it let a monster be locked up for the win with the way in in its hand.
def test_hard_takes_a_win_that_is_there():
    static = standing("nightshift", "serpent", 14, (2, 8), (1, 0), ("directive drill knife mold", "cross lucid noname"), ("intake", "motorcade helix defector"),
                      ("lattice broadcast", "press sideways fire coldtrail oracle sprint photograph embassy"),
                      {1: ("static", 1, 13, "labyrinth labyrinth*"), 2: ("curfew", 4, 7, "lattice labyrinth lattice")})
    assert turn_of_hard(static).over == (THIEVES, "stolen")
    broadcasts = standing("nightshift", "serpent", 7, (3, 1), (1, 1), ("curfew broadcast intake mold broadcast lattice", "sato photograph"),
                          ("", "defector briefcase borrowedlock"), ("drill directive", "oracle press embassy"), {}, runs=1)
    assert turn_of_hard(broadcasts).over == (GUARDS, "burned out")
    hot = standing("corridor", "graves", 9, (C.TARGET[GUARDS] - 1, 0), (5, 5), ("drill ocean", "sato"), ("", ""), ("", ""), {1: ("saint", 3, 7, "")})
    assert Bot("guards", "hard", random.Random(1), tries=600).move(hot) == ("lock", 1)
    s = turn_of_hard(clockwork_in_sight(), answer=("close",))
    assert s.score[THIEVES] == 3 and s.cells[4].card < 0


# 22: nothing better to do with the last action, it broke into a lie it knew would burn it out; and at 8 of 9 it walked past two alarms into one.
def test_hard_does_not_burn_itself_out():
    assert turn_of_hard(a_lie_that_ends_it()).over is None and turn_of_hard(a_lie_that_ends_it(), 1).over is None
    s = standing("corridor", "graves", 16, (4, 8), (7, 10), ("", "van press bell"), ("", "sato cross"), ("saint rain ocean mold budget drill", "sprint sprint oracle"),
                 {1: ("", 0, 9, "vault lastdoor"), 2: ("hallway", 1, 15, "choir theater* team")})
    s.seen -= {s.cells[2].card}
    for m in (("run", 2), ("close",), ("take",)):
        s.do(m)
    assert s.lie_burns(-1, s.cells[2].heat) > 3 and ("back",) in s.moves()
    assert Bot("thieves", "hard", random.Random(0), tries=600).move(s) == ("back",)


# 24: a machine so slow that the clock has run out before the first try. 24: two seconds went by before anything was seen of its turn; what follows may take as
# long as the thing before it is seen.
def test_hard_plays_well_enough_with_no_time_and_is_never_long_about_it():
    late = lambda: itertools.count(0, 100).__next__  # noqa: E731
    assert all(turn_of_hard(a_lie_that_ends_it(), seed, clock=late()).over is None for seed in range(3))
    assert sum(turn_of_hard(clockwork_in_sight(), seed, ("close",), late()).score[THIEVES] == 3 for seed in range(4)) >= 3
    for since, did, within in ((0.0, "", 0.6), (2.0, "lay", 1.4), (2.0, "gain", 0.6)):
        now = [since]

        def clock() -> float:  # it goes on by a hundredth whenever it is looked at, and it is looked at before every deal that is tried
            now[0] += .01
            return now[0]

        bot, s = Bot("thieves", "hard", random.Random(1)), clockwork_in_sight()
        bot.clock, bot.did = clock, did
        assert bot.move(s) in s.moves() and now[0] - since < within


# --- Hard, seen by a critic (24) -------------------------------------------------------------------------------------------------------------


# It put its doors before cells everyone had looked into, and lost the match to what was taken out of its hand; it laid a monster without a door, two points
# from the end.
def test_hard_guards_what_is_robbed():
    s = standing("blackfiles", "serpent", 21, (2, 6), (9, 5), ("answerbox mirror mirror saint vault", "photograph helix sato sprint"), ("", "lucid cross sato"),
                 ("rain archivist archivist relocation broadcast rotation", "press noname benefactor fire embassy briefcase oracle motorcade defector"),
                 {1: ("coverstory", 3, 5, "theater desk rook*"), 2: ("portrait", 0, 19, "hallway* lowalarm*"), 3: ("answerbox", 3, 13, ""), 4: ("ghost", 3, 5, "rook")},
                 runs=1, office="lowalarm")
    s.acts = 2
    assert len(turn_of_hard(s).cells[OFFICE].doors) == 3
    s = turn_of_hard(standing("secondchance", "wreckers", 7, (1, 7), (10, 2), ("deepwell heaven labyrinth ward patient", "helix"), ("", "cross motorcade sato"),
                              ("hallway", "oracle sato fire sprint cross sprint embassy"), {1: ("", 0, 5, "team* guillotine*")}))
    assert all(cell.doors or cell.card < 0 or s.cards[cell.card].kind != MONSTER for cell in s.cells)


def shown_four() -> Site:
    """The thieves were in the office and have seen four of the five cards the guards hold, no monster among them."""
    s = standing("nightshift", "wreckers", 5, (0, 0), (11, 3), ("drill broadcast lattice broadcast intake", "redstring helix helix sato"), ("", "sato"),
                 ("coverstory labyrinth labyrinth", "sprint safehouse bell fire press"), {1: ("", 0, -1, "lattice lattice")}, runs=2)
    s.seen.update(s.hand[GUARDS][:4])
    return s


# It laid two lies the thieves had just been shown, and broke into one it knew, sure the guards would close a door that let it turn back.
def test_hard_goes_by_what_has_been_shown():
    s = shown_four()
    drill, *rest = s.hand[GUARDS][:4]
    s.do(("lay", drill, 2))
    assert not {*rest} & {cell.card for cell in turn_of_hard(s).cells}
    s = standing("blackfiles", "serpent", 12, (0, 0), (3, 1), ("theatre archivist lowalarm rotation relocation saint", "briefcase sato sprint cross lucid defector sprint"),
                 ("archivist", "noname helix motorcade"), ("portrait", "press sideways"), {1: ("", 0, 9, "hallway* vault desk*"), 2: ("answerbox", 3, 11, "lowalarm")},
                 won=("rain mirror", "static"))
    s.acts, s.once = 2, {s.table[THIEVES][0]}  # Ilya has looked at it
    assert turn_of_hard(s).cells[2].card >= 0


# With the money for both doors of a warm cell it took more money and ended its turn, and the Ocean was locked up. And it drew a card, with The Aftercare Ward
# and the monster it warms in its hand. Two matches in three are won by the better move, and it finds it five times of six.
def test_hard_does_the_thing_the_turn_is_for():
    def comes(seed: int) -> bool:
        s = standing("corridor", "graves", 12, (0, 0), (10, 5), ("choir lastdoor anchor rain", "bell bell van"), ("", "redstring van cross sato"),
                     ("lattice", "press blackout noname sprint sprint press sideways"), {1: ("ocean", 2, 11, "vault team*")}, won=("ocean", "saint rain"))
        s.seen.discard(s.cells[1].card)
        return turn_of_hard(s, seed).cells[1].card < 0

    def warm(seed: int) -> bool:
        s = standing("secondchance", "wreckers", 7, (0, 0), (10, 2), ("deepwell heaven labyrinth ward patient", "helix"), ("", "cross motorcade sato"),
                     ("hallway", "oracle sato fire sprint cross sprint embassy"), {1: ("", 0, 5, "team* guillotine*")}, runs=3, won=("vending", "patient clockwork patient"))
        s.acts = 2
        s = turn_of_hard(s, seed)
        return any(cell.heat == 3 and s.cards[cell.card].kind == MONSTER for cell in s.cells if cell.card >= 0)

    assert sum(map(comes, range(3))) >= 2 and sum(map(warm, range(3))) >= 2


# --- What every level goes by ------------------------------------------------------------------------------------------------------------------


# 24: a card the thieves were shown lies in the guards' hand still, or where one was put since; the computer guessed anew. 22: and in the middle of a break-in
# it thought the doors before it were gone.
def test_what_was_shown_is_not_forgotten():
    s = shown_four()
    four = set(s.hand[GUARDS][:4])
    s.do(("lay", s.hand[GUARDS][0], 2))
    s.do(("lay", s.hand[GUARDS][-1], 3))
    run = At("zero 0 zero lowalarm", hand=FIVE).run(1, "close").s
    hard = Bot("guards", "hard", random.Random(1))
    for seed in range(20):
        w = s.clone()
        redeal(w, THIEVES, random.Random(seed), thief=hard.thief)
        assert four <= {*w.hand[GUARDS], w.cells[2].card, w.cells[3].card}
        w = run.clone()
        redeal(w, THIEVES, random.Random(seed))
        assert w.run.path == w.cells[1].doors


# 24: heat on a lie the thieves had seen, The Burning Elevator on a cheap door before an empty cell, a second Chief Sato, and a break-in before a Front Desk
# nobody could pass.
def test_nothing_is_spent_on_what_is_known_or_empty():
    def weighs(at: At, *move) -> bool:
        assert at.can(*move), "the rules allow it"
        return at.move(*move) in choices(at.s)

    unseen, seen, monster = (At(cell, guards=True) for cell in ("zero 1", "zero 1", "saint 1"))
    seen.s.seen.add(seen.id("zero"))
    monster.s.seen.add(monster.id("saint"))
    assert weighs(unseen, "heat", 1) and weighs(monster, "heat", 1) and not weighs(seen, "heat", 1)
    wreck = ("play", "fire", (1, 0))
    empty = At("zero 0 rook+", hand="fire", crew="cross")
    dear = At("zero 0 vault+", hand="fire", crew="sato")
    assert weighs(empty, *wreck)
    for at in (empty, dear):
        at.s.cells[1].card = -1
    assert not weighs(empty, *wreck) and weighs(dear, *wreck)
    twice = At(hand="sato", crew="cross")
    assert weighs(twice, "play", "sato")
    twice.s.table[THIEVES] += twice.make("sato", False)
    assert not weighs(twice, "play", "sato")
    assert weighs(At(crew="sato", theirs="saint"), "run", OFFICE) and not weighs(At(theirs="saint"), "run", OFFICE)


# 23: thieves who had found The Ocean ran at it three times a turn with empty pockets, so guards who left it lying were told 98 of 100 and robbed.
def test_thieves_who_found_the_ocean_get_the_money_first():
    carried = 0
    for seed in range(20):
        at, rng = At("ocean 0", hand="bell van cross", money=1), random.Random(seed)
        s, turn = at.s, at.s.turn
        s.seen.add(at.id("ocean"))
        s.log = []
        while s.over is None and s.turn == turn:
            s.do(quick.pick(s, rng))
        carried += s.cells[1].card < 0
        assert not [e for e in s.log if e["what"] == "stays"]
    assert carried > 10


# --- Regular --------------------------------------------------------------------------------------------------------------------------------------


# 22: a first match, thieves against Regular, was won 11-0 without one door before a cell.
def test_guards_on_regular_have_a_card_behind_a_door_by_the_second_round():
    guarded = 0
    pairs = [(g.key, t.key) for g in SITES for t in CREWS][::2]
    for n, pair in enumerate(pairs):
        match = registry.build_match(n, *pair, *(registry.BOTS[b](n, d) for b, d in zip(("regular", "quick"), pair)))
        s = match.game.site
        while s.over is None and s.turn < 4:
            d = PORT.decision(match.game)
            assert PORT.apply(match.game, match.bots[d.seat].decide(match.game, d, PORT)).ok
        guarded += any(s.cells[p].doors for p in s.laid())
    assert guarded >= 5, f"{guarded} of {len(pairs)}"


# 23: they stayed out of every warm cell and threw three cards of six away, so nobody could lie to them.
def test_thieves_on_regular_come_for_a_warm_curtain_and_do_not_throw_a_full_hand_away():
    went = thrown = 0
    for seed, (g, t) in enumerate([(g.key, t.key) for g in SITES for t in CREWS] * 3):
        s, rng = site(g, t, seed), random.Random(seed)
        monster = next(c for c in s.hand[GUARDS] + s.deck[GUARDS] if s.cards[c].kind == MONSTER and s.cards[c].need >= 3)
        for zone in (s.hand[GUARDS], s.deck[GUARDS]):
            zone[:] = [c for c in zone if c != monster]
        s.cells[1] = C.Cell(monster, 1, [], s.turn)
        pass_turn(s)
        s.money[THIEVES], turn, bot = 6, s.turn, Bot("thieves", "regular", rng)
        while len(s.hand[THIEVES]) < s.hand_limit(THIEVES):
            s.draw(THIEVES)
        while s.over is None and s.turn == turn:
            m = bot.move(s) if s.to_move()[0] == THIEVES else quick.pick(s, rng)
            went += m == ("run", 1)
            thrown += m[0] == "drop"
            s.do(m)
    assert went >= 6 and thrown <= 12, (went, thrown)
