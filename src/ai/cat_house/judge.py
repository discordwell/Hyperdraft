"""Who stands better in a match of Cats at the start of a round, learned from thousands of quick matches.

``features`` names what a position holds, as the side that leads has it over the other; ``chance`` weighs them with the
numbers in ``judge.json``, which ``scripts/table/learn.py`` finds. Both hands count by their cats, so ask it only about a
dealt world, never about a match with a hand somebody must not see. The search asks it thousands of times a second:
``Judge`` keeps the numbers by cat for one match."""
from __future__ import annotations

import json
from math import exp
from pathlib import Path

from src.engine import cat_house as E

FILE = Path(__file__).with_name("judge.json")
WEIGHTS: dict[str, float] = json.loads(FILE.read_text()) if FILE.exists() else {}


def _room(h: E.House, side: int) -> int:
    """How many more cats may eat at the side's bowl: from -2 (well sick) to 5."""
    return max(-2, min(5, E.holds(h, side) - h.totals[side][E.AT_BOWL]))


def features(h: E.House) -> dict[str, float]:
    me = h.leader
    left = E.ROUNDS + 1 - h.round
    u = left / E.ROUNDS
    out: dict[str, float] = {"lead": 1.0, "lead.left": u}

    def add(name: str, x: float) -> None:
        out[name] = out.get(name, 0.0) + x

    better = (E.better(h, 0), E.better(h, 1))
    add(f"points.{left}", (E.score(h, me) - E.score(h, 1 - me)) / 10)
    add(f"better.{left}", (better[me] - better[1 - me]) / 5)
    for side, sign in ((me, 1.0), (1 - me, -1.0)):
        t = h.totals[side]
        add("next", sign * h.next[side])
        add("eyes.left", sign * u * bool(t[E.EYES] or h.heads[side].eyes))
        add(f"room.{_room(h, side)}", sign)
        add(f"room.{_room(h, side)}.left", sign * u)
        add("couch.left", sign * u * t[E.ON_COUCH] / 5)
        add("sunbeam.left", sign * u * t[E.IN_SUN] / 5)
        add("bowl.left", sign * u * t[E.AT_BOWL] / 5)
        add(f"head.{h.heads[side].key}.left", sign * u)
        for cat, _ in E.cats_at(h, side):
            add(f"house.{h.cats[cat].key}", sign)
            add(f"house.{h.cats[cat].key}.left", sign * u)
        for cat in h.hand[side]:
            add(f"hand.{h.cats[cat].key}", sign)
            add("scrappy", sign * (better[1 - side] - better[side]) / 5 * (h.cats[cat].breed == E.SCRAPPY))
        if h.round <= E.HALF:
            for cat in h.library[side]:
                add(f"library.{h.cats[cat].key}", sign)
        if numbers := [h.cats[cat].number for cat in h.hand[side]]:
            add("numbers", sign * sum(numbers) / 10)
            add("biggest", sign * max(numbers) / 10)
            add("smallest", sign * min(numbers) / 10)
    return out


class Judge:
    """``chance`` for one match, the same as weighing ``features`` and many times as fast."""

    def __init__(self, h: E.House, weights: dict[str, float] = WEIGHTS):
        get = lambda name: weights.get(name, 0.0)
        key = {cat: spec.key for cat, spec in h.cats.items()}
        self.house = {c: get(f"house.{k}") for c, k in key.items()}
        self.house_left = {c: get(f"house.{k}.left") for c, k in key.items()}
        self.number = {c: spec.number for c, spec in h.cats.items()}
        self.hand = {c: get(f"hand.{k}") + get("numbers") * self.number[c] / 10 for c, k in key.items()}
        self.library = {c: get(f"library.{k}") for c, k in key.items()}
        self.scrappy = {c: get("scrappy") / 5 * (spec.breed == E.SCRAPPY) for c, spec in h.cats.items()}
        lefts = range(E.ROUNDS + 1)
        self.points = [get(f"points.{n}") / 10 for n in lefts]
        self.better = [get(f"better.{n}") / 5 for n in lefts]
        self.room = {n: (get(f"room.{n}"), get(f"room.{n}.left")) for n in range(-2, 6)}
        self.head = [get(f"head.{head.key}.left") for head in h.heads]
        self.eyes, self.next = get("eyes.left"), get("next")
        self.places = tuple(get(f"{name}.left") / 5 for name in E.PLACES)
        self.biggest, self.smallest = get("biggest") / 10, get("smallest") / 10
        self.lead, self.lead_left = get("lead"), get("lead.left")

    def odds(self, h: E.House) -> float:
        """The logarithm of the odds that the side that leads wins."""
        left = E.ROUNDS + 1 - h.round
        u, ahead = left / E.ROUNDS, E.better(h, 0) - E.better(h, 1)
        z = self.points[left] * (E.score(h, 0) - E.score(h, 1)) + self.better[left] * ahead
        house, house_left, hand, scrappy, library = self.house, self.house_left, self.hand, self.scrappy, self.library
        couch, sunbeam, bowl = self.places
        for side in (0, 1):
            t, room = h.totals[side], self.room[_room(h, side)]
            flat, late = self.next * h.next[side] + room[0], room[1] + self.head[side]
            late += couch * t[E.ON_COUCH] + sunbeam * t[E.IN_SUN] + bowl * t[E.AT_BOWL]
            if t[E.EYES] or h.heads[side].eyes:
                late += self.eyes
            for cats in h.lie[side]:
                for c in cats:
                    flat += house[c]
                    late += house_left[c]
            behind = ahead if side else -ahead
            for c in h.hand[side]:
                flat += hand[c] + scrappy[c] * behind
            if h.hand[side]:
                numbers = [self.number[c] for c in h.hand[side]]
                flat += self.biggest * max(numbers) + self.smallest * min(numbers)
            if left > E.ROUNDS - E.HALF:
                for c in h.library[side]:
                    flat += library[c]
            z += -flat - u * late if side else flat + u * late
        return (-z if h.leader else z) + self.lead + self.lead_left * u

    def chance(self, h: E.House, side: int) -> float:
        """How likely ``side`` wins from the start of this round."""
        p = 1 / (1 + exp(-max(-30.0, min(30.0, self.odds(h)))))
        return p if side == h.leader else 1.0 - p
