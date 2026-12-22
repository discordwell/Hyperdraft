"""How likely a side is to win from the start of a turn: the judge, and on top of it a small net that was learned from the same matches.

The judge (``judge.py``) adds up what each thing is worth by itself, which is what a search needs that asks it thousands of times a
second. The net also knows what things are worth together, and tells better who wins: it has the last word on a line that was
played on. ``net.json`` is made by ``scripts/table/learn.py net``.
"""
from __future__ import annotations

import json
from operator import mul
from pathlib import Path
from typing import Any

from src.ai.depths.judge import JUDGE, NAMES, cards_of, side_row
from src.engine.depths_core import FLAG_IDS, Sea

FILE = Path(__file__).with_name("net.json")


class Net:
    """One layer of units that count only above nought. ``units``: for each the weights of the judge's ``features`` by name."""

    def __init__(self, kept: dict[str, Any]):
        self.at: dict[str, int] = {name: i for i, name in enumerate(kept["names"])}
        self.units: list[list[float]] = [[float(w) for w in unit] for unit in kept["in"]]
        self.bias: list[float] = [float(b) for b in kept["bias"]]
        self.out: list[float] = [float(w) for w in kept["out"]]
        self.rest = float(kept["c"])
        self.cards: dict[str, list[float]] = {name: [unit[i] for unit in self.units] for name, i in self.at.items()
                                              if name.startswith(("water.", "force.", "hand."))}
        self.rows: dict[tuple[str, bool], list[list[float]]] = {}

    def _side(self, fleet: str, moves: bool) -> list[list[float]]:
        """For each unit the weights of a side's row: that of the side to ``move``, or of the other."""
        if (fleet, moves) not in self.rows:
            parts = ["", fleet + "."] + (["me."] if moves else [])
            self.rows[fleet, moves] = [[sum([unit[self.at[part + name]] for part in parts if part + name in self.at]) for name in NAMES]
                                       for unit in self.units]
        return self.rows[fleet, moves]

    def value(self, sea: Sea, side: int) -> float:
        """The logarithm of ``side``'s odds to win from here."""
        me = sea.active
        mine, theirs = side_row(sea, me), side_row(sea, 1 - me)
        a, b = self._side(sea.boats[FLAG_IDS[me]].card.name, True), self._side(sea.boats[FLAG_IDS[1 - me]].card.name, False)
        sums = [bias + sum(map(mul, mine, a[i])) - sum(map(mul, theirs, b[i])) for i, bias in enumerate(self.bias)]
        for i in (me, 1 - me):
            for name in cards_of(sea, i):
                weights = self.cards.get(name)
                if weights is not None:
                    sums = [s + w for s, w in zip(sums, weights)] if i == me else [s - w for s, w in zip(sums, weights)]
        total = self.rest + JUDGE.value(sea, me) + sum([s * w for s, w in zip(sums, self.out) if s > 0])
        return total if side == me else -total


NET = Net(json.loads(FILE.read_text()))
