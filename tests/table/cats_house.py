"""A position of Cats laid for a test: two hands and what already lies in the houses, each cat by its key, or a plain one as "sneaky:5"."""
from __future__ import annotations

import random

from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E

PLACE = {name: i for i, name in enumerate(E.PLACES)}
CALM = "sneaky:0"  # a second cat in each hand, so that the round is no last one


class Nobody(E.Head):
    text = ""


def cat(key: str) -> E.Cat:
    if ":" not in key:
        return CATS[key]
    breed, number = key.split(":")
    return E.Cat(key, key, int(number), breed, E.Power())


class Table:
    """Side 0 leads. What lies in a house is "fluffy:3@couch"."""

    def __init__(self, mine: str = CALM, theirs: str = CALM, lies: str = "", their_lies: str = "", heads=("nobody", "nobody"),
                 round: int = 2, later: tuple[str, str] = ("", "")):
        homes = [[tuple(item.split("@")) for item in side.split()] for side in (lies, their_lies)]
        hands, libraries = (mine.split(), theirs.split()), [x.split() for x in later]
        decks = [tuple(cat(k) for k in [*hands[s], *(k for k, _ in homes[s]), *libraries[s]]) for s in (0, 1)]
        named = {**HEADS, "nobody": Nobody("nobody", "Nobody")}
        self.h = h = E.deal(((named[heads[0]], decks[0]), (named[heads[1]], decks[1])), 1)
        h.library = [[], []]
        for s in (0, 1):
            n = len(hands[s])
            h.hand[s] = [E.SIDE * s + i for i in range(n)]
            for i, (_, place) in enumerate(homes[s]):
                h.lay(E.SIDE * s + n + i, s, PLACE[place])
            h.library[s] = [E.SIDE * s + n + len(homes[s]) + i for i in range(len(libraries[s]))]
        h.round = round
        h.events = []

    def cat(self, key: str, side: int) -> int:
        return next(c for c in self.h.hand[side] if self.h.cats[c].key == key)

    def lead(self, key: str, place: str) -> "Table":
        E.play(self.h, 4 * self.cat(key, self.h.leader) + PLACE[place])
        return self

    def answer(self, key: str) -> "Table":
        E.play(self.h, 4 * self.cat(key, 1 - self.h.leader))
        return self

    def choose(self, key: str, to: str = "couch") -> "Table":
        E.play(self.h, next(m for m in E.legal(self.h) if m != E.PASS and self.h.cats[m >> 2].key == key and m & 3 == PLACE[to]))
        return self

    def at(self, side: int, place: str) -> set[str]:
        return {self.h.cats[c].key for c in self.h.lie[side][PLACE[place]]}

    @property
    def scores(self) -> tuple[int, int]:
        return E.score(self.h, 0), E.score(self.h, 1)


def played(lead: str, answer: str, place: str = "sunbeam", **more) -> Table:
    """The round played, each side with one more cat in its hand."""
    return Table(f"{lead} {CALM}", f"{answer} {CALM}", **more).lead(lead, place).answer(answer)


def fight(lead: str, answer: str, place: str = "sunbeam", **more) -> int:
    """The side that wins the trick."""
    return next(e["winner"] for e in played(lead, answer, place, **more).h.events if e["kind"] == "fight")


def cats(n: int, at: str) -> str:
    return " ".join(f"sneaky:{i % 9}@{at}" for i in range(n))


def any_match(seed: int, pool: bool = False) -> E.House:
    """Two decks by chance, or any 28 cats of all with any two heads."""
    rng = random.Random(seed)
    if pool:
        some, heads = [CATS[k] for k in rng.sample(sorted(CATS), 28)], [HEADS[k] for k in rng.sample(sorted(HEADS), 2)]
        return E.deal(((heads[0], tuple(some[:14])), (heads[1], tuple(some[14:]))), seed)
    a, b = (DECKS[rng.choice(sorted(DECKS))] for _ in range(2))
    return E.deal(((a.head, a.cats), (b.head, b.cats)), seed)
