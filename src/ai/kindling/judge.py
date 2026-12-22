"""What a position of Kindling is worth to a side: candles first, then what has gone into its creatures, then what the next
blow of each side would do."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Optional

from src.cards.kindling import BOOK
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, State

#: what a side's candles are worth: the last ones most
CANDLES = (0.0, 20.0, 36.0, 49.0, 60.0, 70.0, 79.0)
SIZE = {1: 0.0, 2: 3.5, 3: 8.0}


def reach(st: State, side: int, more: int = 1) -> int:
    """The most the front could do in its next attack with ``more`` lights of any colour, grown if that lets it."""
    b = st.sides[side].front
    if b is None or b.asleep:
        return 0
    held, form, grew = b.lights, b.form, b.grew
    best = 0
    for f in (form, *C.forms(st, b)):
        if f is not form and C.missing(held, f.needs) > more:
            continue
        b.form = f
        b.lights = held + ("any",) * more
        for a in f.attacks:
            if C.cost(st, side, a) <= len(b.lights):
                n = C.force(st, side, b, a) * a.times
                if n > best:
                    best = n
    b.form, b.lights = form, held
    return best


def worth(st: State, side: int, b: Being) -> float:
    """A creature: what has gone into it, how near it is to its next form, less for what it has suffered."""
    full, now = C.health(st, b), C.left(st, b)
    n = len(b.lights)
    v = 2.5 + 2.6 * min(n, 4) + 0.8 * max(0, n - 4) + SIZE[b.form.size] + 1.5 * len(b.gifts)
    grows = C.forms(st, b)
    if grows:
        nearest = min([C.missing(b.lights, f.needs) for f in grows])
        if nearest < 2:
            v += (2 - nearest) * 1.2
    v *= 0.4 + 0.6 * now / full
    return v - 1.2 * min(b.burn, 3) - (1.5 if b.asleep else 0.0) + 0.4 * b.guard


def judge(st: State, me: int) -> float:
    """How a match stands for ``me``, as the logit of its chance to win. ``worths.json`` holds what each fact of a position
    turned out to be worth over some thousand matches of the bot with itself, for the side to move and for the other."""
    turn = C.to_move(st)
    n = st.active if turn is None or turn[1] == "promote" else turn[0]
    z = WORTHS.even + _half(st, n, WORTHS.mover) + _half(st, 1 - n, WORTHS.other)
    return z if n == me else -z


def _half(st: State, i: int, w: "Half") -> float:
    s, foe = st.sides[i], st.sides[1 - i]
    z = w.candles[max(0, min(6, s.candles))] + w.hand[min(len(s.hand), 10)] + w.deck[min(len(s.deck), 40)] + w.bench[len(s.bench)]
    if s.ghosts:
        z += w.ghosts * min(4, len(s.ghosts)) + w.ghost_lights * sum([g[1].size for g in s.ghosts])
    front = s.front
    if front is None:
        z += w.no_front
    for b in s.beings():
        form, lights, n = b.form, b.lights, len(b.lights)
        there, whole = w.forms[form.id][b is front]
        z += there + whole * C.left(st, b) / C.health(st, b) + w.lights[min(n, 12)] + w.gifts * len(b.gifts)
        if b.burn:
            z += w.burn * min(b.burn, 3)
        if b.asleep:
            z += w.asleep
        grows = C.forms(st, b)
        if grows:
            z += w.near[form.size][min(2, min([C.missing(lights, f.needs) for f in grows]))]
        if b is front and n < min([C.cost(st, i, a) for a in form.attacks], default=9):
            z += w.cannot
    facing = foe.front
    if facing is None:
        return z + w.open
    n, now, size = reach(st, i), C.left(st, facing), facing.form.size
    if n < now:
        return z + w.dent * n / max(1, now) * size
    if max(1, size - C.own(st, facing, "dim")) >= foe.candles:
        z += w.wins
    return z + w.fells[size]


class Half:
    """What the facts of one side are worth: ``fitted`` by name, laid out for a quick look."""

    def __init__(self, fitted: dict[str, float]):
        w = lambda name: fitted.get(name, 0.0)
        self.candles = [w(f"c{n}") for n in range(7)]
        self.hand = [w("hand") * n + w("hand4") * min(n, 4) for n in range(11)]
        self.deck = [w("deck") * n + sum(w(f"d{k}") for k in (0, 3, 7, 12) if n <= k) for n in range(41)]
        self.bench = [w("bench") * n + (0.0 if n else w("nobench")) for n in range(C.BENCH + 1)]
        self.lights = [w("lights") * min(n, 4) + w("more") * max(0, n - 4) for n in range(13)]
        self.ghosts, self.ghost_lights, self.gifts, self.burn = w("ghosts"), w("glights"), w("gifts"), w("burn")
        self.asleep, self.no_front, self.cannot, self.open = w("asleep"), w("nofront"), w("cannot"), w("open")
        self.dent, self.wins = w("dent"), w("wins")
        self.fells = [w(f"fells{n}") for n in range(4)]
        self.near = [[w(f"near{size}_{n}") for n in range(3)] for size in range(4)]
        self.forms = {card.id: [(w(f"{at}size{card.size}") + w(f"form_{card.id}"), w(f"{at}left{card.size}") + w(f"left_{card.id}"))
                                for at in "BF"] for card in BOOK.cards.values() if card.kind == C.KIN}


class Worths:
    def __init__(self, fitted: dict[str, Any]):
        self.even: float = fitted["even"]
        self.mover, self.other = Half(fitted["mover"]), Half(fitted["other"])


WORTHS = Worths(json.loads(Path(__file__).with_name("worths.json").read_text()))


def blow(st: State, side: int, b: Optional[Being], n: int, sure: float) -> float:
    """What a blow of ``n`` to ``b``, were it this side's front, would be worth to the other."""
    s = st.sides[side]
    if b is None:
        return sure * (CANDLES[s.candles] - CANDLES[max(0, s.candles - 1)]) if n else 0.0
    now = C.left(st, b)
    if n < now:
        return sure * 0.75 * n
    out = min(s.candles, max(1, b.form.size - C.own(st, b, "dim")))
    if out >= s.candles:
        return sure * 400.0
    return sure * (CANDLES[s.candles] - CANDLES[s.candles - out] + worth(st, side, b) - 2.0)
