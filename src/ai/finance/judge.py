"""Who stands better on the floor, learned from thousands of quick matches: the chance to win for the side to move.

``features`` names what a position at the start of a turn holds, each as what the side to move has less what the other has;
``Judge`` weighs them with the numbers in ``judge.json``, which ``scripts/table/learn.py`` finds. Both hands and the orders
face down count by their cards, so ask it only about a dealt world, never about a match with a hand somebody must not see."""
from __future__ import annotations

import json
import math
import random
from pathlib import Path
from typing import Optional

from src.engine import finance_core as C
from src.engine.finance_core import CARDS, Floor

FILE = Path(__file__).with_name("judge.json")
STEPS = (3, 6, 10, 15, 21, 28, 36, 45)
LATE = 14.0         # the turn, counting both sides', from which the late weights hold whole
LEFT = 14           # Capital left after what lies on the floor has struck: more than this is all the same
WON = 50.0          # what a match that is over is worth, as a judge counts (in logits)

_HAND: dict[str, str] = {}
_FLOOR: dict[str, str] = {}
_LEFT = {(who, n): f"{who}.left.{n}" for who in ("me", "foe") for n in range(-1, LEFT + 1)}
_CAPITAL = [(step, f"capital.{step}", f"late.capital.{step}") for step in STEPS]


def _names() -> None:
    for name in CARDS:
        _HAND[name] = "hand." + name
        _FLOOR[name] = "floor." + name


def through(sizes: list[tuple[int, int, bool]], walls: int, more: int) -> int:
    """What Traders (attack, health, whether it goes past) take from the other side at once, ``more`` Debt taken for it, each
    of the ``walls`` ready Traders there having blocked the biggest it can."""
    n = 0
    for attack, _, slips in sorted(sizes, reverse=True):
        if walls and not slips:
            walls -= 1
        else:
            n += attack + more
            more = 0
    return n


class Judge:
    def __init__(self, weights: dict[str, float]):
        self.weights = weights

    def value(self, f: Floor, seat: int) -> float:
        """How ``seat`` stands at the start of a turn, as the logit of its chance."""
        if f.winner is not None:
            return WON - 0.01 * f.turn if f.winner == seat else 0.01 * f.turn - WON
        v = _weigh(f, self.weights, None)
        return v if f.active == seat else -v


def moody(judge: Judge, much: float, rng: random.Random) -> Judge:
    """A judge that holds one thing dearer and another cheaper than ``judge`` does, each by a factor of its own."""
    return Judge({name: w * math.exp(rng.gauss(0.0, much)) for name, w in judge.weights.items()})


def features(f: Floor) -> dict[str, float]:
    """What the position at the start of a turn holds, as the side whose turn it is has it over the other."""
    found: dict[str, float] = {}
    _weigh(f, {}, found)
    return found


def _weigh(f: Floor, weights: dict[str, float], found: Optional[dict[str, float]]) -> float:
    """The sum of everything the position holds, each by its weight; ``found`` is told what that was."""
    v = 0.0

    def add(name: str, x: float) -> None:
        nonlocal v
        v += weights.get(name, 0.0) * x
        if found is not None:
            found[name] = found.get(name, 0.0) + x

    if not _HAND:
        _names()
    me = f.active
    late = min(1.0, f.turn / LATE)
    add("turn", 1.0)
    add("late.turn", late)
    auras = f.auras()
    ready = [0, 0]
    sizes: list[list[tuple[int, int, bool]]] = [[], []]
    rooms = [0, 0]
    for seat in (me, 1 - me):
        sign = 1.0 if seat == me else -1.0
        s = f.seats[seat]
        capital = max(0, s.capital)
        for step, name, later in _CAPITAL:
            x = sign * min(capital, step) / 10.0
            add(name, x)
            add(later, x * late)
        attack = health = least = debt = slip = trample = insured = room = 0
        for p in s.floor:
            a, h = f.attack(p, auras), min(f.health(p, auras), 12)
            goes = f.has(p, C.SLIPS)
            sizes[seat].append((a, h, goes))
            if not p.spent:
                ready[seat] += 1
            attack += a - p.debt
            health += h
            least += min(a, h)
            debt += p.debt
            room += f.room(p)
            if goes:
                slip += a
            if p.words:
                if C.TRAMPLES in p.words:
                    trample += a
                if C.INSURED in p.words:
                    insured += 1
            add(_FLOOR[p.card.name], sign)
            for worn in p.gear:
                add(_FLOOR[worn[1].name], sign)
        rooms[seat] = room
        for p in s.fixtures:
            add(_FLOOR[p.card.name], sign)
            if p.card.use is not None:
                add("holds", sign * p.mark / 5.0)
        for p in s.hidden:
            add(_FLOOR[p.card.name], sign)
        now = far = 0
        for _, card in s.hand:
            add(_HAND[card.name], sign)
            if card.cost <= s.cash_most + 1:
                now += 1
            else:
                far += card.cost - s.cash_most - 1
        day = f.day if seat == me else f.bill_day(seat)
        rate, then = f.rate(seat, day), f.rate(seat, day + 1)
        bill, bodies = rate * debt, len(s.floor)
        for name, later, x in (("attack", "late.attack", attack / 5.0), ("health", "late.health", health / 5.0),
                               ("least", "late.least", least / 5.0), ("debt", "late.debt", debt / 5.0),
                               ("cards", "late.cards", len(s.hand) / 5.0), ("bodies", "late.bodies", bodies / 4.0)):
            add(name, sign * x)
            add(later, sign * x * late)
        add("now", sign * now)
        add("far", sign * far)
        add("insured", sign * insured)
        add("slips", sign * slip / 5.0)
        add("tramples", sign * trample / 5.0)
        add("due.hurts", sign * f.due(seat) / (capital + 1.0))
        add("dry", sign * max(0, 5 - len(s.library)) / 5.0)
        add("alone", sign * (bodies == 0))
        if debt:
            add("bill", sign * bill / 5.0)
            add("bill.next", sign * then * debt / 5.0)
            add("bill.hurts", sign * bill / (capital + 1.0))
            add("ruined", sign * (bill >= capital))
        if room:
            add("room", sign * room / 5.0)
            add("room.free" if rate == 0 else "room.dear" if rate > 1 else "room.one", sign * room / 5.0)
    for seat, who in ((me, "me"), (1 - me, "foe")):
        n = through(sizes[seat], ready[1 - seat], rooms[seat])
        add(_LEFT[who, max(-1, min(LEFT, f.seats[1 - seat].capital - n))], 1.0)
        add("me.hit" if seat == me else "foe.hit", n / 10.0)
    return v


def chance(v: float) -> float:
    return 1 / (1 + math.exp(-max(-30.0, min(30.0, v))))


JUDGE = Judge(json.loads(FILE.read_text()) if FILE.exists() else {})
