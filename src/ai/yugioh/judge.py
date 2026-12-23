"""Who stands better, learned from matches: every card has a number for the hand, for the field and for lying face-down.

``chance(d, seat)`` is ``seat``'s chance to win from here. It is asked about dealt worlds, so it reads every card in them.
The numbers are in ``judge.json``, fitted to matches our own bots played (``scripts/table/duel_learn.py``); they add up to
logits, one side's less the other's.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, MONSTER, SET, Duel

NUMBERS: dict[str, float] = json.loads(Path(__file__).with_name("judge.json").read_text())
KNOTS = [0, 500, 1000, 2000, 3000, 4500, 6000, 8000, 12000]  # what a life point is worth changes at each


def _table(sign: str) -> dict[str, float]:
    """The numbers of one place, by card. A card the matches never showed there counts like any other."""
    return {name: NUMBERS.get(f"{sign}:{name}", 0.0) for name in Y.CARDS}


def _steps(name: str, most: int) -> list[float]:
    """What the first ``n`` of something are worth together."""
    out = [0.0]
    for n in range(1, most + 1):
        out.append(out[-1] + NUMBERS.get(f"{name}{n}", 0.0))
    return out


def _life(lp: int) -> float:
    return sum(NUMBERS.get(f"life{hi}", 0.0) * min(1.0, (lp - lo) / (hi - lo)) for lo, hi in zip(KNOTS, KNOTS[1:]) if lp > lo)


from src.cards.yugioh import core_cards  # noqa: E402,F401  (fills CARDS, which the tables go by)

HELD, UP, DOWN, LAID, OPEN, COUNT = (_table(sign) for sign in "husbon")
HAND, MONSTERS, BACKS = _steps("hand", 6), _steps("mons", 3), _steps("back", 3)
LIFE = [_life(100 * n) for n in range(121)]
ATTACK, TOP, DEFENCE, THIN, TURN = (NUMBERS.get(n, 0.0) / k for n, k in (
    ("attack", 1000.0), ("top", 1000.0), ("def", 1000.0), ("thin", 10.0), ("turn", 1.0)))


def side(d: Duel, seat: int) -> float:
    """What one side has, in logits."""
    v: float = LIFE[min(d.lp[seat] // 100, 120)]
    hand = d.hand[seat]
    v += HAND[min(len(hand), 6)]
    for c in hand:
        v += HELD[d.name[c]]
    mons = top = 0
    for m in d.field[seat]:
        if m is None:
            continue
        mons += 1
        if m.pos == SET:
            v += DOWN[m.card.name]
            continue
        v += UP[m.card.name]
        if m.pos == ATK:
            a = Y.attack_of(d, m)
            v += a * ATTACK
            if a > top:
                top = a
        else:
            v += Y.defence_of(d, m) * DEFENCE
    downs = 0
    for b in d.back[seat]:
        if b is None:
            continue
        if not b.up:
            downs += 1
            v += LAID[b.card.name]
        elif b.card.kind != MONSTER:
            v += OPEN[b.card.name] + b.mark * COUNT[b.card.name]
    left = len(d.deck[seat])
    if left < 10:
        v += (10 - left) * THIN
    return v + top * TOP + MONSTERS[min(mons, 3)] + BACKS[min(downs, 3)]


def chance(d: Duel, seat: int) -> float:
    if d.over is not None:
        return 0.5 if d.over[0] is None else float(d.over[0] == seat)
    return 1.0 / (1.0 + math.exp(side(d, 1 - seat) - side(d, seat) - (TURN if d.active == seat else -TURN)))
