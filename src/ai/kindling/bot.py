"""Kindling's opponent: the shared search with a judge of positions that knows what the lights are for."""
from __future__ import annotations

from typing import Any, Optional

from src.ai.core.budget import Budget, tiers
from src.ai.core.planner import PlannerBot
from src.ai.core.port import Action, Decision, GamePort
from src.ai.kindling.port import SIDE, THINKING, KindlingGame
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, State

HARD = Budget(search_nodes=320, beam=12, worlds=4, replay_lines=5, wall_ceiling_s=3.0)
BUDGETS = tiers(HARD)

#: what a side's candles are worth: the last ones most
CANDLES = (0.0, 20.0, 36.0, 49.0, 60.0, 70.0, 79.0)
SIZE = {1: 0.0, 2: 3.5, 3: 8.0}


def reach(st: State, side: int, more: int = 1) -> int:
    """The most the front could do in its next attack with ``more`` lights of any colour, grown if that lets it."""
    b = st.sides[side].front
    if b is None or b.asleep:
        return 0
    held, form, grew = b.lights, b.form, b.grew
    best = 0
    for f in (form, *C.forms(st, b)):
        if f is not form and C.missing(held, f.needs) > more:
            continue
        b.form = f
        b.lights = held + ("any",) * more
        for a in f.attacks:
            if a.cost <= len(b.lights):
                n = C.force(st, side, b, a) * a.times
                if n > best:
                    best = n
    b.form, b.lights = form, held
    return best


def worth(st: State, side: int, b: Being) -> float:
    """A creature: what has gone into it, how near it is to its next form, less for what it has suffered."""
    full, now = C.health(st, b), C.left(st, b)
    n = len(b.lights)
    v = 2.5 + 2.6 * min(n, 4) + 0.8 * max(0, n - 4) + SIZE[b.form.size] + 1.5 * len(b.gifts)
    nearest = min((C.missing(b.lights, f.needs) for f in C.forms(st, b)), default=3)
    v += max(0, 2 - nearest) * 1.2
    v *= 0.4 + 0.6 * now / full
    return v - 1.2 * min(b.burn, 3) - (1.5 if b.asleep else 0.0) + 0.4 * b.guard


def judge(st: State, me: int) -> float:
    v = 0.0
    for i, sign in ((me, 1.0), (1 - me, -1.0)):
        s = st.sides[i]
        half = CANDLES[max(0, min(s.candles, 6))] + 1.6 * min(len(s.hand), 9) + 1.2 * min(len(s.ghosts), 4)
        for b in s.beings():
            half += worth(st, i, b)
        if not s.bench:
            half -= 5.0
        half += 0.15 * len(s.deck)
        v += sign * half
    turn = C.to_move(st)
    if turn is None:
        return v
    n = turn[0] if turn[1] in ("main", "take") else st.active
    first, then = reach(st, n), reach(st, 1 - n)
    v += (1.0 if n == me else -1.0) * (_blow(st, 1 - n, first, 0.8) - _blow(st, n, then, 0.35))
    return v


def _blow(st: State, side: int, n: int, sure: float) -> float:
    """What a blow of ``n`` to this side's front would be worth to the other."""
    s = st.sides[side]
    b = s.front
    if b is None:
        return sure * (CANDLES[s.candles] - CANDLES[max(0, s.candles - 1)]) if n else 0.0
    now = C.left(st, b)
    if n < now:
        return sure * 0.75 * n
    out = min(s.candles, max(1, b.form.size - C.own(st, b, "dim")))
    if out >= s.candles:
        return sure * 400.0
    return sure * (CANDLES[s.candles] - CANDLES[s.candles - out] + worth(st, side, b) - 2.0)


def evaluate(game: KindlingGame, seat: str) -> float:
    return judge(game.st, SIDE[seat])


class Bot:
    """The search thinks over the plain rules; what it answers is the table's own move, words and all."""

    def __init__(self, seat: str, budget: Budget, rng: Any, reply: int = 0):
        self.planner = PlannerBot(seat, evaluate, budget, rng, reply=reply, guard=lambda port: THINKING,
                                  turn=lambda game: game.st.turn)

    def decide(self, game: KindlingGame, decision: Decision, port: GamePort) -> Action:
        chosen = self.planner.decide(game, decision, port)
        if port is THINKING:
            return chosen
        return next(a for a in port.legal(game, decision) if a.id == chosen.id)
