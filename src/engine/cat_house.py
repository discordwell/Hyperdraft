"""Cats: the rules of the house. The page a person reads is ``docs/cards/cats.md``; this module is what it describes.

Two sides (0 and 1), each with a house of three places, a deck and a cat at the head of the house. Ten rounds. In each
round one side LEADS a cat and names the PLACE at stake, the other ANSWERS with a cat, and the winner takes both cats
home to that place on its own side. The lead alternates, unless a cat or a head says otherwise. Six cats to begin with, five
more after round 5: one more than there are rounds, so that the last cat of a hand is still a choice.

    couch     every cat on it makes your cats 1 better
    sunbeam   2 points a cat
    bowl      3 points a cat, until more eat there than it holds (4): then all are sick, and each costs 1 point

What a cat is lives on the cat (``Cat``: number, breed, ``Power``), so this file names no card. A power is a small
object whose hooks the trick below calls; what a cat does by lying somewhere is ``Adds``, plain numbers that go onto
its house's ``totals`` as it lies down and come off as it leaves, so nothing here ever counts cats twice.

``House`` changes in place. ``legal(h)`` lists the moves as small integers, ``play(h, move)`` takes one, and nothing
else moves the game. ``copy()`` costs a few microseconds: the bot plays thousands of matches to the end for one move.
"""
from __future__ import annotations

import random
import re
from dataclasses import dataclass
from typing import Any, Iterator, Optional

from src.engine import faults

ROUNDS = 10
HAND = 6  # cats dealt at the start
HALF, MORE = 5, 5  # after this round so many more
COUCH, SUNBEAM, BOWL = 0, 1, 2
PLACES = ("couch", "sunbeam", "bowl")

SLEEK, FLUFFY, SCRAPPY, SNEAKY = "sleek", "fluffy", "scrappy", "sneaky"
BREEDS = (SLEEK, FLUFFY, SCRAPPY, SNEAKY)
SLEEK_LEADS = 2  # a Sleek cat that leads is this much better

SUN_POINTS, BOWL_POINTS, SICK_POINTS, BOWL_HOLDS = 2, 3, -1, 4

LEAD, ANSWER, PLACE, CHOOSE, OVER = "lead", "answer", "place", "choose", "over"
PASS = -1

_SIGN = re.compile(r"\{[^{}]*\}")


def plain(says: str) -> str:
    """A sentence without its signs."""
    return _SIGN.sub("", says)


# What a house adds up, kept as its cats come and go.
(ON_COUCH, IN_SUN, AT_BOWL, COUCH_BETTER, COUCH_EACH, HUSH, BETTER, SUN_EACH, SUN_FULL, ROOM, POINTS, RENT, OWN_BOWL,
 OWN_POINTS, EYES) = range(15)
_AT = (ON_COUCH, IN_SUN, AT_BOWL)
FULL_SUN = 4  # cats in the sunbeam from which ``sun_full`` counts


@dataclass(frozen=True)
class Adds:
    """What a cat adds to its house while it lies there. ``on`` limits the rest to one place."""

    counts: int = 1  # cats it counts as, wherever it lies
    both: bool = False  # it counts at that place in the other house too
    couch_too: bool = False  # it counts on the couch as well, wherever it lies
    on: Optional[int] = None
    better: int = 0  # your cats are this much better, couch or no couch
    couch_better: int = 0  # the couch makes your cats this much better still
    couch_each: int = 0  # the couch pays this much a cat
    hush: int = 0  # their couch helps nobody
    sun_each: int = 0  # the sunbeam pays this much more a cat
    sun_full: int = 0  # the same, while ``FULL_SUN`` cats or more lie there
    room: int = 0  # the bowl holds this many more
    points: int = 0
    rent: int = 0  # at the end, points for each cat on the other couch
    own_points: Optional[int] = None  # it scores this itself at the bowl, sick or not
    eyes: int = 0  # you see their hand


class Power:
    """What one cat does. Every hook is optional; ``None`` on the class means the trick skips it."""

    says: str = ""  # what it does in a sentence, with a sign before the words it stands for: "{plate:+4}4 points when ..."
    theirs: str = ""  # the same, told to the other side; empty where it names none
    text: str = ""  # what it does, without the signs
    adds: Adds = Adds()
    does = "sends"  # what it does to a cat it has go somewhere, told of it: "Loud Kevin drives Crumpet to your sunbeam"
    picks = False  # when it wins, its side names the place after all
    leaves_with_winner = False  # when it loses, the cat that beat it runs off
    again = False  # when it wins, its side leads the next round too
    quiets = False  # the other cat's power does nothing in this trick
    hides_place = False  # leading unseen, it does not say the place either
    needs = 0  # so many cats of its house have to lie at the place already, or winning does nothing there

    better = None  # better(h, trick, side) -> int: how much better it is in this trick
    claims = None  # claims(mine, theirs) -> bool: it wins whatever the numbers say
    won = None  # won(h, trick): before the cats lie down
    lost = None
    goes = None  # goes(h, trick, side, place, won) -> (side, place), or None: back to its owner's hand
    brings = None  # brings(h, trick, side) -> the cat that came along or None: it won, and both cats have lain down
    lands = None  # lands(h, side, place, cat): it lay down there, though another may have sent it on since
    asks = None  # asks(h, trick) -> [move]: what its winner may choose once the cats lie down; PASS among them
    chose = None  # chose(h, trick, move)
    offers = ("", "")  # how a choice reads, with {cat}, {place} (where it lies), {to} and {both} (cats of the trick); and how PASS reads
    wants = ""  # what is asked of the winner then, in three words or four: the page had only "Your choice" (a player, 2026-12-29)

    def told(self, head: "Head", mine: bool) -> str:
        """What it says while it works for a house with this head: to that house (``mine``) or to the one across."""
        return self.says if mine else self.theirs or self.says

    def __init_subclass__(cls) -> None:
        cls.text = plain(cls.says)


_CATS: dict[str, "Cat"] = {}
_HEADS: dict[str, "Head"] = {}


def _cat(key: str) -> "Cat":
    return _CATS[key]


def _head(key: str) -> "Head":
    return _HEADS[key]


@dataclass(frozen=True)
class Cat:
    """One cat, the same object in every match and every copy of one."""

    key: str
    name: str
    number: int
    breed: str
    power: Power
    flavor: str = ""

    def __post_init__(self) -> None:
        self._spare()
        a = self.power.adds
        mine, theirs = [], []
        for place in range(3):
            add = [(_AT[place], a.counts)]
            if a.on is None or a.on == place:
                add += [(i, n) for i, n in ((BETTER, a.better), (COUCH_BETTER, a.couch_better), (HUSH, a.hush),
                                            (COUCH_EACH, a.couch_each), (SUN_EACH, a.sun_each), (SUN_FULL, a.sun_full),
                                            (ROOM, a.room), (POINTS, a.points), (RENT, a.rent), (EYES, a.eyes)) if n]
            if a.couch_too:
                add.append((ON_COUCH, a.counts))
            if place == BOWL and a.own_points is not None:
                add += [(OWN_BOWL, a.counts), (OWN_POINTS, a.own_points)]
            mine.append(tuple(add))
            theirs.append(((_AT[place], 1),) if a.both else ())
        object.__setattr__(self, "mine", tuple(mine))
        object.__setattr__(self, "theirs", tuple(theirs))
        _CATS[self.key] = self

    def _spare(self) -> None:
        """What its power does is skipped when its code trips (``faults``)."""
        nothing = {"better": 0, "claims": False, "goes": lambda h, t, side, place, won: (side, place), "asks": lambda h, t: [PASS]}
        for hook in ("better", "claims", "won", "lost", "goes", "brings", "lands", "asks", "chose"):
            if (fn := getattr(self.power, hook)) is not None:
                setattr(self.power, hook, faults.skips(fn, self.name, nothing.get(hook)))

    def __reduce__(self) -> tuple:
        return _cat, (self.key,)


class Head:
    """The cat at the head of a house: one rule, always on for its side."""

    says: str = ""  # as a power's
    theirs: str = ""  # the same, told to the other side
    text: str = ""  # what it says, without the signs
    room = 0  # the bowl holds this many more
    couch_gives = 1  # how much better each cat on the couch makes the others
    their_sun = 0  # the other side's sunbeam pays this much more a cat
    after_loss = 0  # after a lost trick, the next cat is this much better
    hits_back = False  # after a lost trick, it leads the next round
    keeps: Optional[int] = None  # its cats lie down at this place on their own side even when they lose
    eyes = False  # it sees their hand

    def __init_subclass__(cls) -> None:
        cls.text = plain(cls.says)

    def __init__(self, key: str, name: str, flavor: str = ""):
        self.key, self.name, self.flavor = key, name, flavor
        _HEADS[key] = self

    def __reduce__(self) -> tuple:
        return _head, (self.key,)


class Trick:
    """The cats on the floor. ``winner`` and the rest are set once it is answered; ``parts``, what each number is made of,
    only while events are kept."""

    __slots__ = ("lead", "place", "answer", "winner", "best", "other", "numbers", "why", "parts")

    def __init__(self) -> None:
        self.lead = self.answer = self.best = self.other = self.winner = self.place = None
        self.numbers = self.why = self.parts = None

    def copy(self) -> "Trick":
        t = Trick.__new__(Trick)
        t.lead, t.place, t.answer, t.winner = self.lead, self.place, self.answer, self.winner
        t.best, t.other, t.numbers, t.why, t.parts = self.best, self.other, self.numbers, self.why, self.parts
        return t


SIDE = 16  # a cat's id is SIDE * the side whose deck it came with + its place in the deck list


class House:
    """A match. ``lie[side][place]`` lists the cats there, oldest first; ``totals[side]`` is what they add up to."""

    __slots__ = ("cats", "heads", "hand", "library", "lie", "totals", "gone", "bonus", "next", "seen", "round",
                 "phase", "leader", "trick", "again", "events", "plays", "__dict__")

    def copy(self) -> "House":
        """A twin that may be played on without touching this one. It keeps no events."""
        h = House.__new__(House)
        h.cats, h.heads = self.cats, self.heads
        a, b = self.hand
        h.hand = [a[:], b[:]]
        a, b = self.library
        h.library = [a[:], b[:]]
        (a, b, c), (d, e, f) = self.lie
        h.lie = [[a[:], b[:], c[:]], [d[:], e[:], f[:]]]
        a, b = self.totals
        h.totals = [a[:], b[:]]
        h.gone, h.bonus, h.next, h.seen = self.gone[:], self.bonus[:], self.next[:], self.seen[:]
        h.round, h.phase, h.leader, h.again = self.round, self.phase, self.leader, self.again
        h.trick = self.trick.copy()
        h.events = h.plays = None
        return h

    def tell(self, kind: str, **what: Any) -> None:
        """Note what happened, with the match as it stands after it (``then``)."""
        if self.events is not None:
            self.events.append({"kind": kind, **what, "then": self.copy()})

    # ---------------------------------------------------------------- lying down and leaving
    def lay(self, cat: int, side: int, place: int) -> None:
        self.count(cat, side, place)
        self.lie[side][place].append(cat)

    def count(self, cat: int, side: int, place: int) -> None:
        spec = self.cats[cat]
        t = self.totals[side]
        for i, n in spec.mine[place]:
            t[i] += n
        if spec.theirs[place]:
            t = self.totals[1 - side]
            for i, n in spec.theirs[place]:
                t[i] += n

    def lift(self, cat: int, side: int, place: int) -> None:
        self.lie[side][place].remove(cat)
        spec = self.cats[cat]
        t = self.totals[side]
        for i, n in spec.mine[place]:
            t[i] -= n
        if spec.theirs[place]:
            t = self.totals[1 - side]
            for i, n in spec.theirs[place]:
                t[i] -= n

    def move(self, cat: int, side: int, place: int, to_side: int, to_place: int, sent_by: int) -> None:
        """``sent_by``, here and in ``leave``: the cat whose doing it is."""
        self.lift(cat, side, place)
        self.lay(cat, to_side, to_place)
        if self.events is not None:
            self.tell("moves", cat=cat, side=side, place=place, to_side=to_side, to_place=to_place, **self.doing(sent_by))

    def leave(self, cat: int, side: int, place: int, sent_by: int) -> None:
        self.lift(cat, side, place)
        self.gone.append(cat)
        if self.events is not None:
            self.tell("leaves", cat=cat, side=side, place=place, **self.doing(sent_by))

    def doing(self, cat: int) -> dict[str, Any]:
        return {"sent_by": cat, "does": self.cats[cat].power.does}

    def where(self, cat: int) -> Optional[tuple[int, int]]:
        for side in (0, 1):
            for place in (0, 1, 2):
                if cat in self.lie[side][place]:
                    return side, place
        return None

    def wake(self, cat: int, side: int, place: int) -> None:
        """It leaves the house for the side's hand, in plain sight."""
        self.lift(cat, side, place)
        self.hand[side].append(cat)
        self.seen[1 - side] |= 1 << cat
        self.tell("returns", cat=cat, side=side)

    def visit(self, side: int, place: int) -> Optional[int]:
        """The next cat of the side's library lies down there."""
        if not self.library[side]:
            return None
        cat = self.library[side].pop(0)
        self.lay(cat, side, place)
        self.tell("visits", cat=cat, side=side, place=place)
        return cat

    def score_more(self, side: int, points: int, cat: Optional[int] = None, among: bool = False) -> None:
        """Points for what ``cat`` did; ``among``: for each who lies where the trick is about."""
        self.bonus[side] += points
        if points and self.events is not None:
            self.tell("points", side=side, points=points, cat=cat, among=among)


# ── What a house is worth ───────────────────────────────────────────────────


def couch(h: House, side: int) -> int:
    """How much better the couch makes this side's cats."""
    t = h.totals[side]
    return 0 if h.totals[1 - side][HUSH] else h.heads[side].couch_gives * t[ON_COUCH] + t[COUCH_BETTER]


def better(h: House, side: int) -> int:
    """How much better this side's cats are for the couch and whoever lies in the house."""
    return couch(h, side) + h.totals[side][BETTER]


def sun_each(h: House, side: int) -> int:
    t = h.totals[side]
    each = SUN_POINTS + t[SUN_EACH] + h.heads[1 - side].their_sun + (t[SUN_FULL] if t[IN_SUN] >= FULL_SUN else 0)
    return each if each > 0 else 0


def holds(h: House, side: int) -> int:
    n = BOWL_HOLDS + h.totals[side][ROOM] + h.heads[side].room
    return n if n > 0 else 0


def sick(h: House, side: int) -> bool:
    return h.totals[side][AT_BOWL] > holds(h, side)


def points(h: House, side: int) -> dict[str, int]:
    """The side's points by where they come from; ``score`` is their sum."""
    t = h.totals[side]
    each = SICK_POINTS if sick(h, side) else BOWL_POINTS
    return {"couch": t[COUCH_EACH] * t[ON_COUCH], "sunbeam": sun_each(h, side) * t[IN_SUN],
            "bowl": each * (t[AT_BOWL] - t[OWN_BOWL]) + t[OWN_POINTS],
            "more": h.bonus[side] + t[POINTS] + t[RENT] * h.totals[1 - side][ON_COUCH]}


def score(h: House, side: int) -> int:
    t = h.totals[side]
    n = t[IN_SUN]
    each = SUN_POINTS + t[SUN_EACH] + h.heads[1 - side].their_sun + (t[SUN_FULL] if n >= FULL_SUN else 0)
    return (h.bonus[side] + t[POINTS] + t[RENT] * h.totals[1 - side][ON_COUCH] + t[COUCH_EACH] * t[ON_COUCH]
            + (each * n if each > 0 else 0)
            + (SICK_POINTS if sick(h, side) else BOWL_POINTS) * (t[AT_BOWL] - t[OWN_BOWL]) + t[OWN_POINTS])


# ── The trick ───────────────────────────────────────────────────────────────


def unseen(h: House, cat: int) -> bool:
    """Whether this cat leads under the blanket: the other side sees the place, not the cat, until it answers."""
    return h.cats[cat].breed == SNEAKY


def number(h: House, cat: int, side: int, place: int, leads: bool, other: Optional[int] = None,
           why: Optional[list[tuple[str, int]]] = None) -> int:
    """How good the cat is for ``side`` in a trick for ``place``, against ``other`` when that is known. ``why`` collects
    the parts."""
    spec = h.cats[cat]
    base, breed = spec.number, SLEEK_LEADS if leads and spec.breed == SLEEK else 0
    own = 0
    if spec.power.better is not None and not (other is not None and h.cats[other].power.quiets):
        own = spec.power.better(h, cat, side, place, leads, other)
    if why is not None:
        why += [(k, n) for k, n in (("number", base), ("power", own), ("breed", breed), ("couch", couch(h, side)),
                                    ("house", h.totals[side][BETTER]), ("next", h.next[side])) if n]
    return base + own + breed + couch(h, side) + h.totals[side][BETTER] + h.next[side]


def low_wins(h: House, lead: int) -> bool:
    return h.cats[lead].breed == SCRAPPY


def compare(h: House, lead: int, answer: int, place: int) -> tuple[bool, tuple[int, int], str]:
    """Whether the lead wins, both numbers, and what settled it ("bigger", "smaller", "tie" or "power")."""
    a = number(h, lead, h.leader, place, True, answer)
    b = number(h, answer, 1 - h.leader, place, False, lead)
    la, lb = h.cats[lead].power, h.cats[answer].power
    if la.claims is not None and not lb.quiets and la.claims(a, b):
        return True, (a, b), "power"
    if lb.claims is not None and not la.quiets and lb.claims(b, a):
        return False, (a, b), "power"
    if a == b:
        return True, (a, b), "tie"
    if h.cats[lead].breed == SCRAPPY:
        return a < b, (a, b), "smaller"
    return a > b, (a, b), "bigger"


def _answered(h: House, winner: Optional[int] = None) -> None:
    t = h.trick
    leads, t.numbers, t.why = compare(h, t.lead, t.answer, t.place)
    if winner is not None:
        leads = winner == h.leader
    t.winner = h.leader if leads else 1 - h.leader
    t.best, t.other = (t.lead, t.answer) if leads else (t.answer, t.lead)
    if h.events is not None:
        t.parts = ([], [])
        number(h, t.lead, h.leader, t.place, True, t.answer, why=t.parts[0])
        number(h, t.answer, 1 - h.leader, t.place, False, t.lead, why=t.parts[1])
        h.tell("fight", lead=t.lead, answer=t.answer, place=t.place, numbers=t.numbers, why=t.why, winner=t.winner,
               low=low_wins(h, t.lead), unseen=unseen(h, t.lead),
               hushed=next((c for c, by in ((t.answer, t.lead), (t.lead, t.answer)) if h.cats[by].power.quiets), None))
    if h.cats[t.best].power.picks and not h.cats[t.other].power.quiets:
        h.phase = PLACE
    else:
        _home(h)


def _home(h: House) -> None:
    """The cats go home: points and trades first, then the loser's cat lies down, then the winner's, then what they do."""
    t = h.trick
    winner, loser, best, other, place = t.winner, 1 - t.winner, t.best, t.other, t.place
    bp, op = h.cats[best].power, h.cats[other].power
    b_quiet, o_quiet = op.quiets, bp.quiets
    ill = (sick(h, 0), sick(h, 1)) if h.events is not None else None
    h.next[0] = h.next[1] = 0
    if bp.won is not None and not b_quiet:
        bp.won(h, t, winner)
    if op.lost is not None and not o_quiet:
        op.lost(h, t, loser)
    lain = []
    side = loser if h.cats[other].breed == FLUFFY or h.heads[loser].keeps == place else winner
    at: Any = (side, place)
    if op.goes is not None and not o_quiet:
        at = op.goes(h, t, side, place, False)
    if at is None:
        h.hand[loser].append(other)
        h.seen[winner] |= 1 << other
        h.tell("returns", cat=other, side=loser)
    else:
        h.lay(other, *at)
        h.tell("lies", cat=other, side=at[0], place=at[1], counts=op.adds.counts)
        if not o_quiet:
            lain.append((other, at))
    if op.leaves_with_winner and not o_quiet:
        h.gone.append(best)
        h.tell("leaves", cat=best, side=winner, place=None, **h.doing(other))
    else:
        at = (winner, place)
        if bp.goes is not None and not b_quiet:
            at = bp.goes(h, t, winner, place, True)
        h.lay(best, *at)
        h.tell("lies", cat=best, side=at[0], place=at[1], counts=bp.adds.counts)
        if not b_quiet:
            lain.append((best, at))
    if bp.brings is not None and not b_quiet:
        friend = bp.brings(h, t, winner)
        if friend is not None:
            lain.append((friend, (winner, place)))
    for cat, (side, where) in lain:  # whoever lay down does what it does then, wherever the one before has sent it
        lands = h.cats[cat].power.lands
        if lands is not None:
            lands(h, side, where, cat)
    if h.heads[loser].after_loss:
        h.next[loser] += h.heads[loser].after_loss
    if bp.again and not b_quiet:
        h.again = True
        h.tell("again", cat=best, side=winner)
    if ill is not None:
        _tell_sick(h, ill)
    if bp.asks is not None and not b_quiet and len(bp.asks(h, t)) > 1:
        h.phase = CHOOSE
        return
    _round_over(h)


def _tell_sick(h: House, before: tuple[bool, bool]) -> None:
    for side in (0, 1):
        if sick(h, side) != before[side]:
            h.tell("sick" if sick(h, side) else "well", side=side)


def _look(h: House) -> None:
    for side in (0, 1):
        if h.totals[side][EYES] or h.heads[side].eyes:
            for cat in h.hand[1 - side]:
                h.seen[side] |= 1 << cat


def draw(h: House, side: int, n: int) -> None:
    drawn = h.library[side][:n]
    del h.library[side][:n]
    h.hand[side] += drawn
    if drawn:
        h.tell("draws", side=side, cats=len(drawn))


def next_leader(h: House, winner: int) -> int:
    """Who leads the round after one that ``winner`` won, unless a cat has a word in it (``again``)."""
    return 1 - winner if h.heads[1 - winner].hits_back else 1 - h.leader


def _round_over(h: House) -> None:
    if h.round == HALF:
        draw(h, 0, MORE)
        draw(h, 1, MORE)
    _look(h)
    h.round += 1
    winner = h.trick.winner
    if h.again:
        h.again = False
        h.leader = winner
    else:
        h.leader = next_leader(h, winner)
    if h.round > ROUNDS:
        h.phase = OVER
        return
    h.phase = LEAD
    h.trick = Trick()


# ── Moves ───────────────────────────────────────────────────────────────────


def to_move(h: House) -> Optional[int]:
    if h.phase == LEAD:
        return h.leader
    if h.phase == ANSWER:
        return 1 - h.leader
    return None if h.phase == OVER else h.trick.winner


def legal(h: House) -> list[int]:
    """A lead is ``4 * cat + place``, an answer ``4 * cat``, a place its index, a choice what the power asks."""
    phase = h.phase
    if phase == LEAD:
        out = []
        for cat in h.hand[h.leader]:
            cat *= 4
            out += (cat, cat + 1, cat + 2)
        return out
    if phase == ANSWER:
        return [4 * cat for cat in h.hand[1 - h.leader]]
    if phase == PLACE:
        return [0, 1, 2]
    if phase == CHOOSE:
        return h.cats[h.trick.best].power.asks(h, h.trick)
    return []


def play(h: House, move: int) -> None:
    """Take a move ``legal`` lists."""
    phase, t = h.phase, h.trick
    if phase == LEAD:
        cat = move >> 2
        h.hand[h.leader].remove(cat)
        t.lead, t.place = cat, move & 3
        h.phase = ANSWER
        if h.events is not None:
            h.tell("leads", cat=cat, side=h.leader, place=t.place, unseen=unseen(h, cat))
        if h.plays is not None:
            h.plays[h.leader].append(h.cats[cat].name)
    elif phase == ANSWER:
        cat = move >> 2
        h.hand[1 - h.leader].remove(cat)
        t.answer = cat
        if h.plays is not None:
            h.plays[1 - h.leader].append(h.cats[cat].name)
        _answered(h)
    elif phase == PLACE:
        t.place = move
        h.tell("picks", side=t.winner, place=move, cat=t.best)
        _home(h)
    else:
        ill = (sick(h, 0), sick(h, 1)) if h.events is not None else None
        if move != PASS:
            h.cats[t.best].power.chose(h, t, move)
        if ill is not None:
            _tell_sick(h, ill)
        _round_over(h)


def once_more(h: House, move: int, winner: Optional[int] = None) -> House:
    """A twin of ``h`` in which ``move`` is taken; an answer leaves the trick to ``winner``, whatever the numbers say."""
    w = h.copy()
    if w.phase != ANSWER:
        play(w, move)
        return w
    w.trick.answer = move >> 2
    w.hand[1 - w.leader].remove(move >> 2)
    _answered(w, winner)
    return w


def powerless(h: House, cat: int) -> House:
    """A twin of ``h`` in which the power of ``cat`` does nothing, nor what it does by lying there."""
    twin = object.__new__(Cat)  # not made, or it would be the cat of that name from now on (``_CATS``)
    twin.__dict__.update({**h.cats[cat].__dict__, "power": Power(), "mine": tuple(((at, 1),) for at in _AT), "theirs": ((), (), ())})
    w = h.copy()
    w.cats = {**h.cats, cat: twin}
    add_up(w)
    return w


# ── Dealing ─────────────────────────────────────────────────────────────────


def deal(decks: tuple[tuple[Head, tuple[Cat, ...]], tuple[Head, tuple[Cat, ...]]], seed: int, first: int = 0) -> House:
    """Both decks shuffled from ``seed``, a hand dealt to each side, ``first`` to lead."""
    h = House()
    h.cats = {SIDE * side + i: cat for side, (_, cats) in enumerate(decks) for i, cat in enumerate(cats)}
    h.heads = (decks[0][0], decks[1][0])
    rng = random.Random(seed)
    h.library = []
    for side, (_, cats) in enumerate(decks):
        order = [SIDE * side + i for i in range(len(cats))]
        rng.shuffle(order)
        h.library.append(order)
    h.hand, h.lie = [[], []], [[[], [], []], [[], [], []]]
    h.totals = [[0] * 15, [0] * 15]
    h.gone, h.bonus, h.next, h.seen = [], [0, 0], [0, 0], [0, 0]
    h.round, h.phase, h.leader, h.again, h.trick = 1, LEAD, first, False, Trick()
    h.events, h.plays = None, [[], []]
    for side in (0, 1):
        draw(h, side, HAND)
    _look(h)
    return h


def add_up(h: House) -> None:
    """What the cats that lie there add to their houses, counted anew: a match taken up again may find other numbers on them."""
    h.totals = [[0] * 15, [0] * 15]
    for side in (0, 1):
        for place, cats in enumerate(h.lie[side]):
            for cat in cats:
                h.count(cat, side, place)


def redeal(h: House, side: int, rng: random.Random) -> None:
    """Everything ``side`` cannot see dealt again, in place: their hand but for the cats it has seen, both libraries,
    and a cat that leads unseen (with its place, when that is a secret too)."""
    them, seen, t = 1 - side, h.seen[side], h.trick
    covered = h.phase == ANSWER and h.leader == them and unseen(h, t.lead) and not seen >> t.lead & 1
    known = [c for c in h.hand[them] if seen >> c & 1]
    pool = [c for c in h.hand[them] if not seen >> c & 1] + h.library[them]
    if covered:
        pool.append(t.lead)
    pool.sort()
    rng.shuffle(pool)
    if covered:
        secret = h.cats[t.lead].power.hides_place
        t.lead = next(c for c in pool if unseen(h, c) and h.cats[c].power.hides_place == secret)
        pool.remove(t.lead)
        if secret:
            t.place = rng.randrange(3)
    n = len(h.hand[them]) - len(known)
    h.hand[them] = known + pool[:n]
    h.library[them] = pool[n:]
    h.library[side].sort()
    rng.shuffle(h.library[side])


def unknown(h: House, side: int) -> list[int]:
    """The other side's cats that ``side`` has not seen: in its hand, in its deck, and the one under the blanket."""
    them, t = 1 - side, h.trick
    out = [c for c in h.hand[them] if not h.seen[side] >> c & 1] + h.library[them]
    if h.phase == ANSWER and h.leader == them and unseen(h, t.lead) and not h.seen[side] >> t.lead & 1:
        out.append(t.lead)
    return sorted(out)


def covers(h: House, side: int) -> list[tuple[int, int]]:
    """Every cat that may lie under the blanket ``side`` is to answer, with each place it may be led for."""
    lead = h.trick.lead
    secret = h.cats[lead].power.hides_place
    return [(c, place) for c in unknown(h, side) if unseen(h, c) and h.cats[c].power.hides_place == secret
            for place in ((0, 1, 2) if secret else (h.trick.place,))]


def deals(h: House, side: int) -> list[House]:
    """What ``side`` cannot see, laid out in every way its next move could tell apart: each cat that may lie under the
    blanket at each place it may be led for, and every cat that may come next out of either deck. Where no cat brings
    another one along, two orders of the decks are enough to show that they are not known."""
    them, t = 1 - side, h.trick
    covered = h.phase == ANSWER and h.leader == them and unseen(h, t.lead) and not h.seen[side] >> t.lead & 1
    hidden, mine = unknown(h, side), sorted(h.library[side])
    known = [c for c in h.hand[them] if h.seen[side] >> c & 1]
    held = len(h.hand[them]) - len(known)
    out = []
    for lead, place in covers(h, side) if covered else [(t.lead, t.place)]:
        pool = [c for c in hidden if c != lead]
        friends = any(h.cats[c].power.brings is not None for c in (*h.hand[side], t.answer, lead) if c is not None)
        for k in range(max(2, len(pool), len(mine)) if friends else 2):
            w = h.copy()
            w.trick.lead, w.trick.place = lead, place
            order, own = (cats[k % len(cats):] + cats[:k % len(cats)] if cats else [] for cats in (pool, mine))
            w.hand[them], w.library[them], w.library[side] = known + order[:held], order[held:], own
            out.append(w)
    return out


def cats_at(h: House, side: int) -> Iterator[tuple[int, int]]:
    """Every cat that lies in the side's house, with its place."""
    for place in (0, 1, 2):
        for cat in h.lie[side][place]:
            yield cat, place
