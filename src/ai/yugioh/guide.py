"""A whole turn at a time, for a visiting AI: the turns worth a look from here, and what comes of one of them in a deal.

``turns`` gives lines, each the moves of ``seat`` up to the end of its turn or to the first thing one of them turns up. ``fares`` deals
what is hidden, makes a line and has both sides play on. Nothing here knows more than ``seat`` does.
"""
from __future__ import annotations

import random
from dataclasses import replace
from typing import Any, Callable, Optional

from src.ai.yugioh import judge, sense, win
from src.ai.yugioh.bot import END, HARD, Mind, choices, idle, think
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import Duel, Move

Line = tuple[Move, ...]

FIRST = replace(HARD, tries=200)  # for the first move of a line
STEP = Mind(tries=24)  # for the later ones
MOST = 24  # moves of one line


def dealt(d: Duel, seat: int, rng: Any) -> Duel:
    """A copy with everything hidden from ``seat`` dealt again, and nobody asked what they cannot answer."""
    n = d.copy()
    n.plain = True
    Y.redeal(n, seat, rng, sense.guess)
    return n


def let(n: Duel, seat: int, rng: Any) -> bool:
    """The other side decides until ``seat`` is to move: whether all it did was to let things happen or to pick what a card of
    the line had it pick."""
    calm = True
    while n.over is None and n.ask.seat != seat:
        m = sense.quick(n, rng)
        calm = calm and n.ask.kind != "main" and m[0] != "answer"
        Y.take(n, m)
    return calm and n.over is None


def waved(n: Duel, seat: int, rng: Any) -> None:
    """The other side lets things happen until ``seat`` is to move or its own turn begins."""
    while n.over is None and n.ask.seat != seat and n.ask.kind != "main":
        Y.take(n, Y.PASS if n.ask.kind == "respond" else sense.quick(n, rng))


def follow(world: Duel, seat: int, start: Line, rng: Any, how: Callable[[Duel], Move]) -> tuple[Line, Duel]:
    """``start`` and then what ``how`` says, as long as the turn is ``seat``'s and nothing was turned up; and where that leads
    when the other side lets it happen."""
    n = world.copy()
    line: list[Move] = []
    while len(line) < MOST:
        m = start[len(line)] if len(line) < len(start) else how(n)
        if m not in Y.moves(n, every=True):
            break
        Y.take(n, m)
        line.append(m)
        shown = n.shown
        waved(n, seat, rng)
        if shown or n.over is not None or n.ask.seat != seat or n.turn != world.turn:
            break
    return tuple(line), n


def turns(d: Duel, seat: int, rng: Any, count: int, late: Callable[[], bool], sampled: int = 40, firsts: int = 3, step: int = 24) -> list[Line]:
    """Up to ``count`` ways to go on from here that come to different things, the bot's own first."""
    world = dealt(d, seat, rng)
    found: list[Line] = []
    met: set = set()

    def add(line: Line, n: Duel) -> bool:
        k = win.key(n)
        if not line or k in met:
            return False
        met.add(k)
        found.append(line)
        return True

    first = choices(d, seat, rng, FIRST, late)
    mind = replace(STEP, tries=step)
    for m in first[:firsts]:
        add(*follow(world, seat, (m,), rng, lambda n: think(n, seat, rng, mind)))
        if late():
            break
    if len(first) == 1:
        return found
    ours = len(found)
    more: list[tuple[float, int, Line]] = []
    for _ in range(sampled):
        if late():
            break
        line, n = follow(world, seat, (), rng, lambda n: sense.quick(n, rng))
        if add(line, n):
            more.append((0.0, len(more), line))
    del found[ours:]
    if len(more) > count - ours and not late():  # those that do best at a first look
        seeds = [rng.getrandbits(60) for _ in range(6)]
        rated = [(-sum([fares(d, seat, line, s, 3) for s in seeds]), i, line) for _, i, line in more]
        rated.sort()
        more = rated
    return found + [line for _, _, line in more[:count - ours]]


def fares(d: Duel, seat: int, line: Line, seed: int, ahead: int = 3) -> float:
    """``seat``'s chance ``ahead`` turns from now, in the deal ``seed`` makes, when it makes ``line`` and both sides play on. Where
    the other side answers, or the deal has no such move, ``seat`` goes on by itself."""
    rng = random.Random(seed)
    n = dealt(d, seat, rng)
    until = d.turn + ahead
    for m in line:
        if n.over is not None or n.ask.seat != seat or m not in Y.moves(n, every=True):
            break
        Y.take(n, m)
        if not let(n, seat, rng):
            break
    sense.play_out(n, rng, until)
    return judge.chance(n, seat)
