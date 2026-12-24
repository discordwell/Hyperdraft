"""How the bots draft, and the deck laid out from any forty-odd cards.

A pick is worth what the card is, plus what it does for the cards already taken, less what stands between it and the
deck: a colour the drafter is not in. Nobody settles at once: the first picks follow the best card, and colours harden as
the picks add up.

What a card is depends on who looks (``EYES``). Hard has played with it: ``ratings.json``, from how often decks won that
drew it, and a plan only tips the scales. Regular goes by its looks: how rare it is, how large and how quick for its cost,
and whatever its plan can use."""
from __future__ import annotations

import json
import random
from dataclasses import dataclass
from itertools import combinations
from pathlib import Path
from typing import Iterable, Mapping, Optional, Sequence

from src.cards.cube import BASICS, BENCH, CUBE, colour_of
from src.cards.cube.plans import GIVES, WANTS
from src.engine.draft_core import BASIC, CARDS, COLORS

SPELLS, DECK = 23, 40
PLAIN = 2.7                 # a card one is content to play
_learned = json.loads(Path(__file__).with_name("ratings.json").read_text())
EVERY = CUBE + BENCH        # a draft goes on with a card that has left the packs since
RATINGS: dict[str, float] = {n: _learned.get(n, PLAIN) for n in EVERY}
PAIRS = tuple(a + b for a, b in combinations(COLORS, 2))
COLOURS = {name: colour_of(name) for name in CARDS}
CREATURE = frozenset(n for n, c in CARDS.items() if c.creature)
PIPS = {n: tuple(p for p in c.cost.pips) for n, c in CARDS.items()}


def _looks(name: str) -> float:
    c = CARDS[name]
    v = {"common": 2.7, "uncommon": 3.1, "rare": 3.6}.get(c.rarity, 4.0)
    if c.creature:
        v += 0.2 * (c.p + c.t - 2 * c.mv) + (0.4 if "flying" in c.kw else 0.0)
    return v


@dataclass(frozen=True)
class Eye:
    """How somebody looks at cards: what each is worth to them, how much they make of cards that go together, and how
    far one drafter's liking of a card strays from another's."""
    worth: Mapping[str, float]
    bond: float
    taste: float
    late: float = 0.0       # what a card held from the first turn on loses for each mana above three

    def at_once(self, name: str) -> float:
        """What a card is worth to somebody who begins with it in hand."""
        return self.worth[name] - self.late * max(0, CARDS[name].mv - 3)


#: Measured, 1040 matches each, against ``bond`` 1 and ``taste`` .35: ``bond`` 0 wins 54 of 100, ``bond`` 2 wins 45, ``taste`` 0 wins 54.
EYES = {"hard": Eye(RATINGS, 0.3, 0.1, 0.5), "regular": Eye({n: _looks(n) for n in EVERY}, 1.0, 0.35)}
HARD = EYES["hard"]


class Tags:
    """What a pile of cards gives and wants, counted."""

    def __init__(self, names: Iterable[str] = ()):
        self.gives: dict[str, float] = {}
        self.wants: dict[str, float] = {}
        for n in names:
            self.add(n)

    def add(self, name: str) -> None:
        for t in GIVES.get(name, ()):
            self.gives[t] = self.gives.get(t, 0) + 1
        for t in WANTS.get(name, ()):
            self.wants[t] = self.wants.get(t, 0) + 1

    def bond(self, name: str) -> float:
        """What a card does with the pile, 0 to about 1.5 points."""
        out = 0.0
        for t in WANTS.get(name, ()):
            out += 0.9 * min(5.0, self.gives.get(t, 0)) / 5
        for t in GIVES.get(name, ()):
            out += 0.5 * min(3.0, self.wants.get(t, 0)) / 3
        return min(out, 1.5)


# ---------------------------------------------------------------- the deck
def best_deck(pool: Sequence[str], pair: str | None = None, eye: Eye = HARD) -> tuple[list[str], dict[str, int], float]:
    """The best 23 of ``pool`` in two colours (``pair``, or the best pair), the basic lands, and what it is worth."""
    best = None
    for two in ((pair,) if pair else PAIRS):
        able = [n for n in pool if set(COLOURS[n]) <= set(two)]
        chosen, worth = _choose(able, eye)
        if best is None or worth > best[2]:
            best = (chosen, lands_for(chosen, two), worth)
    return best


def _choose(able: list[str], eye: Eye) -> tuple[list[str], float]:
    chosen: list[str] = []
    tags = Tags(able)       # what the pile could do together; close enough to what the deck will
    score = {}
    for k, n in enumerate(able):
        score[k] = eye.worth[n] + 0.8 * eye.bond * tags.bond(n)
    left = sorted(range(len(able)), key=lambda k: -score[k])
    creatures = sum(1 for k in left if able[k] in CREATURE)
    count = {"creature": 0, "early": 0, "late": 0}
    taken: list[int] = []
    while left and len(taken) < SPELLS:
        room = SPELLS - len(taken)
        need_creatures = min(14, creatures) - count["creature"]
        need_early = 6 - count["early"]

        def now(k: int) -> float:
            c = CARDS[able[k]]
            v = score[k]
            if able[k] in CREATURE:
                v += 0.5 if need_creatures >= room else 0.15 if need_creatures > 0 else -0.1
            elif need_creatures >= room:
                v -= 1.5
            if c.mv <= 2 and need_early > 0:
                v += 0.25
            if c.mv >= 5:
                v -= 0.25 * max(0, count["late"] - 2)
            return v
        pick = max(left, key=now)
        left.remove(pick)
        taken.append(pick)
        c = CARDS[able[pick]]
        count["creature"] += able[pick] in CREATURE
        count["early"] += c.mv <= 2
        count["late"] += c.mv >= 5
    chosen = [able[k] for k in taken]
    worth = sum(score[k] for k in taken) - 2.2 * max(0, SPELLS - len(taken)) * 1.5
    worth -= 0.8 * max(0, 12 - count["creature"])
    return chosen, worth


def lands_for(chosen: Sequence[str], two: str) -> dict[str, int]:
    """Basic lands for these cards: up to forty, split by what the costs ask for."""
    total = DECK - len(chosen)
    want = {c: 0.0 for c in two}
    for n in chosen:
        for pip in PIPS[n]:
            for c in pip:
                if c in want:
                    want[c] += 1.0 / len(pip)
    asked = sum(want.values())
    if not asked:
        a = total - total // 2
        return {two[0]: a, two[-1]: total - a} if len(two) > 1 else {two[0]: total}
    if len(two) == 1:
        return {two[0]: total}
    a = round(total * want[two[0]] / asked)
    low = 0 if not want[two[0]] else min(6, total // 2)
    high = total if not want[two[1]] else total - min(6, total // 2)
    a = max(low, min(high, a))
    return {two[0]: a, two[1]: total - a}


def whole(chosen: Sequence[str], lands: dict[str, int]) -> list[str]:
    """The list a match is dealt from."""
    return list(chosen) + [BASICS[c] for c, n in lands.items() for _ in range(n)]


# ---------------------------------------------------------------- picking
class Drafter:
    """One seat of the draft. ``choose`` gives the cards it takes from a pack, best first. The same seed and the same
    packs always give the same picks."""

    def __init__(self, seed: int | str, taste: Optional[float] = None, eye: Eye = HARD):
        dice = random.Random(seed)
        self.eye = eye
        self.taste = {n: dice.gauss(0, eye.taste if taste is None else taste) for n in RATINGS}
        self.pool: list[str] = []
        self.tags = Tags()
        self.seen: dict[str, float] = {c: 0.0 for c in COLORS}     # how good each colour is that is still coming round

    def copied(self) -> "Drafter":
        other = Drafter(0, 0.0, self.eye)
        other.taste, other.pool, other.seen = self.taste, self.pool[:], dict(self.seen)
        other.tags.gives, other.tags.wants = dict(self.tags.gives), dict(self.tags.wants)
        return other

    def depth(self) -> dict[str, float]:
        out = {c: 0.0 for c in COLORS}
        for n in self.pool:
            colours = COLOURS[n]
            for c in colours:
                out[c] += max(0.0, self.eye.worth[n] - 2.0) / (1 if len(colours) == 1 else 1.5)
        return out

    def worth(self, name: str, depth: dict[str, float], best: tuple[str, ...], part: float) -> float:
        """``part``: how much of the draft is over, 0 to 1."""
        v = self.eye.worth[name] + self.taste.get(name, 0.0) * (1 - part) + (0.3 + 0.7 * part) * self.eye.bond * self.tags.bond(name)
        colours = COLOURS[name]
        if not colours:
            return v
        off = [c for c in colours if c not in best]
        strong = depth[best[0]] + depth[best[1]]
        settled = min(1.0, strong / 14.0) * (0.35 + 0.65 * min(1.0, part * 2.0))
        for c in off:
            v -= 2.6 * settled * (1 - 0.6 * min(1.0, depth[c] / max(1.0, depth[best[1]])))
        if len(colours) == 2 and off:
            v -= 0.8 * (1 - settled)
        v += 0.12 * sum(self.seen[c] for c in colours) / len(colours) * (1 - part)
        if part > 0.35:
            early = sum(1 for n in self.pool if CARDS[n].mv <= 2 and n in CREATURE and set(COLOURS[n]) <= set(best))
            late = sum(1 for n in self.pool if CARDS[n].mv >= 5 and set(COLOURS[n]) <= set(best))
            mv = CARDS[name].mv
            v += 0.3 if name in CREATURE and mv <= 2 and early < 5 else 0.0
            v -= 0.3 * max(0, late - 3) if mv >= 5 else 0.0
        return v

    def leaning(self, depth: dict[str, float]) -> tuple[str, str]:
        """The two colours it is in, the deeper one first."""
        pair = max(PAIRS, key=lambda p: (depth[p[0]] + depth[p[1]] + 0.6 * sum(max(0, self.eye.worth[n] - 2) for n in self.pool
                                         if len(COLOURS[n]) == 2 and set(COLOURS[n]) == set(p)), p))
        return (pair[0], pair[1]) if depth[pair[0]] >= depth[pair[1]] else (pair[1], pair[0])

    def liking(self, pack: Sequence[str], part: float) -> dict[str, float]:
        """What each card of a pack is worth to it now."""
        depth = self.depth()
        best = self.leaning(depth)
        return {n: self.worth(n, depth, best, part) for n in pack}

    def choose(self, pack: Sequence[str], take: int, part: float, number: int) -> list[str]:
        likes = self.liking(pack, part)
        out = sorted(pack, key=lambda n: (likes[n], n), reverse=True)[:take]
        if number:                          # what others let through says what they are not taking
            for n in pack:
                for c in COLOURS[n]:
                    self.seen[c] += max(0.0, self.eye.worth[n] - 3.2) * number / len(COLOURS[n]) / 4
        return out

    def take(self, name: str) -> None:
        self.pool.append(name)
        self.tags.add(name)
