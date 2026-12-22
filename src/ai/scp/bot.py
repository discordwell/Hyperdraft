"""The SCP bot: it tries each move it has, plays the next few turns out with the quick player on both sides, and keeps
the move that ends best on average.

It never sees what a person in its seat could not: every try runs in a world dealt from its own view (``port.redeal``),
and in it the quick player judges a face-down card by what the other side can see. So a lie is laid when it works on
somebody who can doubt it. All moves meet the same worlds, and the weaker half drops out after each round.
Regular looks at fewer worlds and not as far.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision
from src.ai.scp import quick, value
from src.ai.scp.port import SEATS, redeal
from src.engine.scp_core import GUARDS, MONSTER, THIEVES, Site


@dataclass(frozen=True)
class Budget:
    tries: int  # plays of the next turns, over all moves
    ahead: int  # turns played out after this one
    keep: float = 0.0  # chance to take the quick player's move instead of looking


LEVELS = {"regular": Budget(40, 1, .12), "hard": Budget(700, 3)}
MOST_STEPS = 220


def same(s: Site, m: tuple) -> Any:
    """Two moves with one key do the same thing (two copies of a card in hand)."""
    if m[0] in ("play", "lay", "door", "use", "drop") and s.cards[m[1]].kind != "boss" and m[1] not in s.table[s.seat]:
        rest = tuple(s.cards[x].key if m[0] == "use" and i else x for i, x in enumerate(m[2])) if len(m) > 2 and isinstance(m[2], tuple) and m[0] == "use" else m[2:]
        return (m[0], s.cards[m[1]].key, *rest) if not isinstance(rest, tuple) or m[0] != "use" else (m[0], s.cards[m[1]].key, rest)
    if m[0] == "use" and len(m) > 2 and isinstance(m[2], tuple):
        return m[0], m[1], m[2][0], s.cards[m[2][1]].key
    return m


def choices(s: Site) -> list[tuple]:
    """The moves worth telling apart. A door before an empty cell counts once for all cells that look alike."""
    out, seen = [], set()
    blank = {}
    for p in range(1, len(s.cells)):
        cell = s.cells[p]
        if cell.card < 0:
            blank.setdefault((tuple(s.cards[d].key + str(d in s.shut) for d in cell.doors)), p)
    alike = set(blank.values())
    for m in s.moves():
        if m[0] in ("lay", "door") and m[2] and s.cells[m[2]].card < 0 and m[2] not in alike:
            continue
        key = same(s, m)
        if key not in seen:
            seen.add(key)
            out.append(m)
    return out


def play_on(s: Site, r: random.Random, until: int) -> float:
    """The guards' chance after the quick player has played both sides up to the start of turn ``until``."""
    pick = quick.pick
    for _ in range(MOST_STEPS):
        if s.over is not None or s.turn >= until and s.run is None and not s.asks:
            break
        s.do(pick(s, r))
    return value.guards_chance(s)


def think(s: Site, seat: int, r: random.Random, budget: Budget) -> tuple[tuple, list[tuple[float, tuple]]]:
    """The best move for ``seat`` and what each was worth to it."""
    left = choices(s)
    if len(left) == 1:
        return left[0], [(0.5, left[0])]
    if budget.keep and r.random() < budget.keep:
        m = quick.pick(s, r)
        return m, [(0.5, m)]
    sums = {m: 0.0 for m in left}
    tries = {m: 0 for m in left}
    rounds = max(1, len(left).bit_length() - 1)
    each = max(1, budget.tries // rounds)
    until = s.turn + 1 + budget.ahead
    order = left[:]
    while True:
        for _ in range(max(2, each // len(order))):
            world = s.clone()
            redeal(world, seat, r)
            luck = r.getrandbits(32)
            for m in order:
                w = world.clone()
                w.do(m)
                v = play_on(w, random.Random(luck), until)
                sums[m] += v if seat == GUARDS else 1 - v
                tries[m] += 1
        order.sort(key=lambda m: -sums[m] / tries[m])
        if len(order) <= 2:
            break
        order = order[:(len(order) + 1) // 2]
    return order[0], sorted(((sums[m] / tries[m], m) for m in left), key=lambda t: -t[0])


class Bot:
    def __init__(self, seat: str, level: str, rng: random.Random, **changes: Any):
        self.seat, self.level, self.rng = seat, level, rng
        self.budget = replace(LEVELS[level], **changes)

    def decide(self, game: Any, decision: Decision, port: Any) -> Action:
        s: Site = game.site
        move, _worth = think(s, SEATS.index(decision.seat), self.rng, self.budget)
        return port.action(s, move)
