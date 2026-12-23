"""How likely a seat wins from here, by the plain facts of both sides (``facts``): a small net, one hidden layer.

A fact of the side to move and a fact of the other side each have a row: what it adds to the log odds, and what it adds
to each hidden sum. The rows are fitted on who won the bot's own matches (``scripts/pokemon_teach.py value``) and stand
in ``value.bin``. It is made for the moment a turn begins, where ``think.weigh`` stops a play-on.
"""
from __future__ import annotations

import base64
import json
import math
import zlib
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from src.ai.pokemon.facts import FACTS, fact_names, facts
from src.engine.pokemon_core import Game

NET = Path(__file__).with_name("value.bin")


class Value:
    def __init__(self, path: Optional[Path] = None):
        self.rows, self.out = kept(path or NET)

    def __call__(self, g: Game, me: int) -> float:
        moving = g.mover
        rows = self.rows
        there = [rows[f] for f in facts(g, moving)] + [rows[FACTS + f] for f in facts(g, 1 - moving)]
        sums = [sum(column) for column in zip(*there)]
        z = sums[0]
        for x, weight in zip(sums[1:], self.out):
            z += weight * math.tanh(x)
        p = 1 / (1 + math.exp(-max(-20.0, min(20.0, z))))
        return p if moving == me else 1 - p


def pack(rows: list[list[float]], out: list[float]) -> bytes:
    """The rows as whole numbers of a byte each, with a scale a row, by the names of their facts."""
    body: dict[str, Any] = {"out": [round(x, 4) for x in out]}
    for name, row in zip([f"{side} {name}" for side in ("ours", "theirs") for name in fact_names()], rows):
        top = max(abs(x) for x in row)
        if top > 0.002:
            small = bytes(round(x / top * 127) + 128 for x in row)
            body[name] = [round(top / 127, 7), base64.b85encode(small).decode()]
    return zlib.compress(json.dumps(body, ensure_ascii=False).encode(), 9)


@lru_cache(maxsize=None)
def kept(path: Path) -> tuple[list[tuple[float, ...]], list[float]]:
    body = json.loads(zlib.decompress(path.read_bytes()))
    out = body.pop("out")
    rows = []
    for name in [f"{side} {name}" for side in ("ours", "theirs") for name in fact_names()]:
        scale, small = body.get(name, (0.0, ""))
        rows.append(tuple([(x - 128) * scale for x in base64.b85decode(small)]) if small else (0.0,) * (len(out) + 1))
    return rows, out
