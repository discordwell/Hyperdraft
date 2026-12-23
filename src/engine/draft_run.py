"""Three packs round a table of four: the rules of the draft itself, with no knowledge of how anybody chooses.

A pod is its seed and the picks made at seat 0: the packs come from the seed, and the other three seats are drafters
that answer the same way every time. So a draft is kept as a seed and a list of picks, and undone by leaving one off."""
from __future__ import annotations

import random
from typing import Iterable, Protocol, Sequence

SEATS, PACKS = 4, 3
SIZE, TAKE = 14, 2      # cards in a pack, cards taken before it moves on
GROUPS = ("W", "U", "B", "R", "G", "gold", "none")


class Chooser(Protocol):
    pool: list[str]

    def choose(self, pack: Sequence[str], take: int, part: float, number: int) -> list[str]: ...
    def take(self, name: str) -> None: ...


def group(colours: str) -> str:
    return "none" if not colours else colours if len(colours) == 1 else "gold"


def deal_packs(seed: int, cube: Iterable[str], colour_of, size: int = SIZE) -> list[list[str]]:
    """Every pack of the draft. No card twice; each pack holds about as much of every colour as the cube does."""
    dice = random.Random(f"packs {seed}")
    cards = sorted(cube)
    dice.shuffle(cards)
    want, piles = SEATS * PACKS * size, {k: [] for k in GROUPS}
    for name in cards:
        piles[group(colour_of(name))].append(name)
    taken: list[str] = []
    for pile in piles.values():
        n = len(pile) * want // len(cards)
        taken += pile[:n]
        del pile[:n]
    rest = [n for pile in piles.values() for n in pile]
    dice.shuffle(rest)
    taken += rest[:want - len(taken)]
    order = {k: n for n, k in enumerate(GROUPS)}
    taken.sort(key=lambda n: order[group(colour_of(n))])
    packs = [taken[k::SEATS * PACKS] for k in range(SEATS * PACKS)]
    dice.shuffle(packs)
    for pack in packs:
        dice.shuffle(pack)
    return packs


class Pod:
    """The table while packs go round. ``others`` sit at seats 1, 2 and 3; seat 0 answers through ``pick``."""

    def __init__(self, packs: list[list[str]], others: Sequence[Chooser], take: int = TAKE):
        self.packs, self.others, self.take = [list(p) for p in packs], list(others), take
        self.size = len(packs[0])
        self.pool: list[str] = []
        self.round, self.number = 0, 0      # which pack, and how many times it has moved on
        self.front = self.packs[:SEATS]

    @property
    def done(self) -> bool:
        return self.round >= PACKS

    @property
    def pack(self) -> list[str]:
        """What lies in front of seat 0."""
        return [] if self.done else self.front[0]

    @property
    def part(self) -> float:
        return (self.round * self.size + self.number * self.take) / (PACKS * self.size)

    def pick(self, names: Sequence[str]) -> None:
        """Seat 0 takes these; the others choose at the same time, and the packs move on."""
        if self.done:
            raise ValueError("The draft is over.")
        due = min(self.take, len(self.pack))
        if len(set(names)) != due or any(n not in self.pack for n in names):
            raise ValueError(f"Take {due} of the cards in the pack.")
        chosen = [list(names)] + [o.choose(self.front[k + 1], self.take, self.part, self.number)
                                  for k, o in enumerate(self.others)]
        for seat, got in enumerate(chosen):
            for name in got:
                self.front[seat].remove(name)
                self.pool.append(name) if seat == 0 else self.others[seat - 1].take(name)
        step = 1 if self.round % 2 else -1          # to the left, to the right, to the left
        self.front = [self.front[(k + step) % SEATS] for k in range(SEATS)]
        self.number += 1
        if not any(self.front):
            self.round, self.number = self.round + 1, 0
            self.front = self.packs[self.round * SEATS:(self.round + 1) * SEATS]
