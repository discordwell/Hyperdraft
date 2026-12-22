"""Who stands better, learned from matches: every card has a number for the hand, for the field and for lying face-down.

``chance(d, seat)`` is ``seat``'s chance to win from here. It is asked about dealt worlds, so it reads every card in them.
The numbers are in ``judge.json``, fitted to matches our own bots played (``scripts/table/duel_learn.py``); they add up to
logits, one side's less the other's. ``matched(d, seat)`` goes by ``matched.json``, which also knows the match-up; the lines a
visiting AI is told are weighed by it, the bots go by ``chance``.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Callable

from src.cards.yugioh.core_decks import DECKS  # (fills CARDS, which the tables go by)
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, MONSTER, SET, Duel

NUMBERS: dict[str, float] = json.loads(Path(__file__).with_name("judge.json").read_text())
MATCHED: dict[str, float] = json.loads(Path(__file__).with_name("matched.json").read_text())
"""Beside the numbers of ``judge.json``, ``burn|x``: how much more ``x`` is worth against Burn, ``burn<x``: to Burn itself, and
``burn-goat``: how the first deck stands against the second at the start."""
KNOTS = [0, 500, 1000, 2000, 3000, 4500, 6000, 8000, 12000]  # what a life point is worth changes at each


class Scale:
    """What each thing on a side is worth, in logits: a card by where it lies, and hands, bodies and life by how much there is.
    A card the matches never showed somewhere counts like any other there."""

    def __init__(self, of: Callable[[str], float]):
        def table(sign: str) -> dict[str, float]:
            return {name: of(f"{sign}:{name}") for name in Y.CARDS}

        def steps(name: str, most: int) -> list[float]:
            """What the first ``n`` of something are worth together."""
            out = [0.0]
            for n in range(1, most + 1):
                out.append(out[-1] + of(f"{name}{n}"))
            return out

        def life(lp: int) -> float:
            return sum([of(f"life{hi}") * min(1.0, (lp - lo) / (hi - lo)) for lo, hi in zip(KNOTS, KNOTS[1:]) if lp > lo])

        self.held, self.up, self.down, self.laid, self.open, self.count = [table(sign) for sign in "husbon"]
        self.hand, self.monsters, self.backs = steps("hand", 6), steps("mons", 3), steps("back", 3)
        self.life = [life(100 * n) for n in range(121)]
        self.attack, self.top, self.defence = of("attack") / 1000, of("top") / 1000, of("def") / 1000
        self.thin = of("thin") / 10


def side(d: Duel, seat: int, s: Scale) -> float:
    """What one side has, in logits."""
    v: float = s.life[min(d.lp[seat] // 100, 120)]
    hand = d.hand[seat]
    v += s.hand[min(len(hand), 6)]
    for c in hand:
        v += s.held[d.name[c]]
    mons = top = 0
    for m in d.field[seat]:
        if m is None:
            continue
        mons += 1
        if m.pos == SET:
            v += s.down[m.card.name]
            continue
        v += s.up[m.card.name]
        if m.pos == ATK:
            a = Y.attack_of(d, m)
            v += a * s.attack
            if a > top:
                top = a
        else:
            v += Y.defence_of(d, m) * s.defence
    downs = 0
    for b in d.back[seat]:
        if b is None:
            continue
        if not b.up:
            downs += 1
            v += s.laid[b.card.name]
        elif b.card.kind != MONSTER:
            v += s.open[b.card.name] + b.mark * s.count[b.card.name]
    left = len(d.deck[seat])
    if left < 10:
        v += (10 - left) * s.thin
    return v + top * s.top + s.monsters[min(mons, 3)] + s.backs[min(downs, 3)]


def chance(d: Duel, seat: int) -> float:
    if d.over is not None:
        return 0.5 if d.over[0] is None else float(d.over[0] == seat)
    turn = TURN if d.active == seat else -TURN
    return 1.0 / (1.0 + math.exp(side(d, 1 - seat, PLAIN) - side(d, seat, PLAIN) - turn))


def matched(d: Duel, seat: int) -> float:
    """``chance`` by numbers that know which deck plays which: a life point is worth more against Burn, a lock less against a deck
    that breaks it. By ``chance`` where one of the decks is new to them."""
    us, them = WHO.get(d.lists[seat], ""), WHO.get(d.lists[1 - seat], "")
    if d.over is not None or not us or not them:
        return chance(d, seat)
    turn = MATCHED["turn"] if d.active == seat else -MATCHED["turn"]
    ahead = side(d, seat, SCALES[us, them]) - side(d, 1 - seat, SCALES[them, us]) + turn + MATCHED.get(f"{us}-{them}", 0.0)
    return 1.0 / (1.0 + math.exp(-ahead))


PLAIN = Scale(lambda k: NUMBERS.get(k, 0.0))
TURN = NUMBERS.get("turn", 0.0)
WHO = {deck.main: deck.id for deck in DECKS.values()}


def _between(us: str, them: str) -> Callable[[str], float]:
    """What a thing is worth to ``us`` against ``them``."""
    return lambda k: MATCHED.get(k, 0.0) + MATCHED.get(f"{them}|{k}", 0.0) + MATCHED.get(f"{us}<{k}", 0.0)


SCALES = {(us, them): Scale(_between(us, them)) for us in DECKS for them in DECKS}
