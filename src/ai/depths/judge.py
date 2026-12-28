"""Who stands better in a Depths position, learned from who won.

A side is a row of sizes (``NAMES``) and the cards it has in the water, in force and in hand. ``judge.json`` weighs them;
``scripts/table/learn.py`` learned the weights from thousands of quick matches; a second step, which is not in this repository, took
the hoarding of cards and torpedoes out of them (docs/cards/depths.md). Learned again without it, they hoard.
The sum is the logarithm of the odds that the side to move wins, asked at the start of its turn: it has its torpedoes and its
card, and has done nothing yet.
"""
from __future__ import annotations

import json
import math
from operator import mul
from pathlib import Path
from typing import Optional

from src.engine.depths_core import FLAG_IDS, MINE, TORPEDOES, Sea

FILE = Path(__file__).with_name("judge.json")
LATE = 16.0  # turns: from here on a match is late

NAMES = ("hull.3", "hull.6", "hull.10", "hull.15", "hull.20", "hull.25", "flag.dark", "flag.dear", "flag.stuck", "flag.loaded", "flag.low",
         "boats", "power", "strong", "hull", "reach", "dark", "dark.power", "loaded", "guard", "guards", "aim", "aim.dark", "kill",
         "cards", "cards.more", "cards.many", "stuck", "idle", "torpedoes", "torpedoes.more", "torpedoes.many", "sonar", "sonar.more", "sonar.many",
         "no guards", "late.cards", "late.power", "late.dark", "late.torpedoes", "late.sonar", "mine.under", "mine")
#: A hidden Flagship is never held for the worse one of two at the same depth, nor is it a gain to lie found on its floor. The weights learned
#: from quick matches said otherwise (whoever is in trouble hides, that may be why), and by them Hard lit the water that its own Flagship lay in.
HIDDEN, CAUGHT = ("flag.dark", "flag.dear"), ("flag.stuck",)


def side_row(sea: Sea, i: int) -> list[float]:
    """The sizes of side ``i``, in the order of ``NAMES``."""
    flag, theirs, side = sea.boats[FLAG_IDS[i]], sea.boats[FLAG_IDS[1 - i]], sea.sides[i]
    left, light, lit, hidden = flag.left, sea.light, sea.lit[i], not sea.seen(flag)
    n = dark = loaded = guards = 0
    power = strong = hull = reach = dark_power = under = laid = 0
    at, theirs_at = flag.depth, theirs.depth
    aim = max(0, sea.power(flag) - abs(at - theirs_at))
    ready = 0
    for boat in sea.boats.values():
        if boat.side != i or boat is flag:
            continue
        card, depth = boat.card, boat.depth
        if card.kind == MINE:
            if any(b.side != i and b.depth == depth for b in sea.boats.values()):
                under += 1
            else:
                laid += 1
            continue
        p, keys, far = sea.power(boat), card.keys, abs(depth - theirs_at)
        n += 1
        power += p
        hull += min(boat.left, 8)
        if p > 3:
            strong += p - 3
        if "homing" in keys:
            aim += p
            reach += p
        else:
            aim += max(0, p - far)
            reach += max(0, p - max(0, far - 1))
        if not (boat.found or lit[depth]):
            dark += 1
            dark_power += p
        if boat.loaded:
            loaded += 1
            if not boat.fresh:
                ready += p
            if "aircraft" not in keys and (-1 <= depth - at <= 1 or "tether" in keys):
                guards += 1
    seen = sea.seen(theirs)
    cards, torpedoes, sonar, late = len(side.hand), side.torpedoes, side.sonar, min(1.0, sea.turn / LATE)
    price = 0
    for held in side.hand:
        price += held.card.torpedoes
    return [min(left, 3) / 5, min(left, 6) / 5, min(left, 10) / 5, min(left, 15) / 5, min(left, 20) / 5, left / 5,
            1.0 if hidden else 0.0, min(sea.price(flag), 6) / 3 if hidden else 0.0,
            1.0 if not hidden and at == flag.card.floor else 0.0, 1.0 if flag.loaded else 0.0, (at - light) / 4,
            n / 4, power / 5, strong / 5, hull / 5, reach / 5, dark / 4, dark_power / 5, loaded / 4,
            1.0 if guards else 0.0, max(0, guards - 1) / 4, aim / 5 if seen else 0.0, 0.0 if seen else aim / 5,
            1.0 if seen and aim >= theirs.left else 0.0,
            min(cards, 3) / 3, min(max(0, cards - 3), 3) / 3, max(0, cards - 6) / 3,
            max(0, price - torpedoes - 2 * TORPEDOES) / 5, max(0, torpedoes - price) / 3, min(torpedoes, 3) / 3, min(max(0, torpedoes - 3), 4) / 3, max(0, torpedoes - 7) / 3,
            min(sonar, 2) / 2, min(max(0, sonar - 2), 4) / 2, max(0, sonar - 6) / 2,
            ready / 5 if side.unanswerable and sea.active == i else 0.0,
            late * cards / 3, late * power / 5, late * dark / 4, late * torpedoes / 3, late * sonar / 2, float(under), float(laid)]


def cards_of(sea: Sea, i: int) -> list[str]:
    side = sea.sides[i]
    return (["water." + b.card.name for b in sea.boats.values() if b.side == i] + ["force." + h.card.name for h in side.standing]
            + ["hand." + h.card.name for h in side.hand])


def features(sea: Sea) -> dict[str, float]:
    """The position by name, as the side to move has it over the other. ``me.``: what the side to move has; under the name
    of its Flagship: what a side of that fleet has, since each fleet wants something else."""
    me = sea.active
    rows = {me: side_row(sea, me), 1 - me: side_row(sea, 1 - me)}
    found = {"turn": 1.0}
    for i, sign in ((me, 1.0), (1 - me, -1.0)):
        fleet = sea.boats[FLAG_IDS[i]].card.name + "."
        for name, x in zip(NAMES, rows[i]):
            for part in ("", fleet):
                found[part + name] = found.get(part + name, 0.0) + sign * x
            if i == me:
                found["me." + name] = x
        for name in cards_of(sea, i):
            found[name] = found.get(name, 0.0) + sign
    return found


class Judge:
    def __init__(self, weights: dict[str, float]):
        self.weights = weights
        self.turn = weights.get("turn", 0.0)
        #: for the side to move and for the other, the weights of a side's row; by its Flagship
        self.me: dict[str, list[float]] = {}
        self.foe: dict[str, list[float]] = {}
        self.water, self.force, self.hand = ({k[len(part):]: w for k, w in weights.items() if k.startswith(part)}
                                             for part in ("water.", "force.", "hand."))

    def _rows(self, fleet: str) -> None:
        w = self.weights

        def held(name: str, x: float) -> float:
            return max(0.0, x) if name in HIDDEN else min(0.0, x) if name in CAUGHT else x
        learned = [w.get(name, 0.0) + w.get(f"{fleet}.{name}", 0.0) for name in NAMES]
        self.foe[fleet] = [held(name, x) for name, x in zip(NAMES, learned)]
        self.me[fleet] = [held(name, x + w.get("me." + name, 0.0)) for name, x in zip(NAMES, learned)]

    def value(self, sea: Sea, side: int) -> float:
        """The logarithm of ``side``'s odds to win from here."""
        me = sea.active
        mine, theirs = sea.boats[FLAG_IDS[me]].card.name, sea.boats[FLAG_IDS[1 - me]].card.name
        for fleet in (mine, theirs):
            if fleet not in self.me:
                self._rows(fleet)
        total = self.turn + sum(map(mul, self.me[mine], side_row(sea, me))) - sum(map(mul, self.foe[theirs], side_row(sea, 1 - me)))
        water, force, hand = self.water, self.force, self.hand
        for boat in sea.boats.values():
            w = water.get(boat.card.name, 0.0)
            total += w if boat.side == me else -w
        for i, s in enumerate(sea.sides):
            sign = 1.0 if i == me else -1.0
            for held in s.standing:
                total += sign * force.get(held.card.name, 0.0)
            for held in s.hand:
                total += sign * hand.get(held.card.name, 0.0)
        return total if side == me else -total


def chance(value: float) -> float:
    return 1 / (1 + math.exp(-max(-30.0, min(30.0, value))))


JUDGE = Judge(json.loads(FILE.read_text()) if FILE.exists() else {})
