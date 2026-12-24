"""A whole turn at a time, for a visiting AI: the turns worth a look from here, and what comes of one of them in a deal.

``turns`` gives lines, each the moves of ``seat`` up to the end of its turn or to the first thing one of them turns up. ``fares`` deals
what is hidden, makes a line and has both sides play on. Nothing here knows more than ``seat`` does.
"""
from __future__ import annotations

import math
import random
from dataclasses import replace
from typing import Any, Callable, Optional

from src.ai.yugioh import judge, sense, win
from src.ai.yugioh.bot import END, HARD, Mind, choices, think, worth_trying
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import Duel, Move

Line = tuple[Move, ...]

FIRST = replace(HARD, tries=600)  # for the first move of a line
MOST = 24  # moves of one line
LOOKS = 20  # deals for a first look at a line
STEMS = 2  # beginnings of a turn that are built on
SLACK = 0.03  # and how much worse than the best turn so far such a beginning may be
GIFTS = frozenset(("Pot of Greed",))
AGAIN = 0.035  # what looking again is worth where a line stops at a card it drew or turned up, in logits for each card in hand
"""The quick player plays the rest of such a turn here, a visitor chooses it anew: with Hard in its place 395 such lines won 2.6 (+-0.5) of 100
matches more, the more the fuller the hand (2026-12-22). Without this a line that draws cards looked worse than one that draws none."""
CHOOSES = frozenset(("play", "use", "pick", "summon", "flip", "call"))  # after an attack or a guess there was nothing in it
SIGHT = 600  # moves tried to see whether a line leaves them a win that lies open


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


def waved(n: Duel, seat: int, rng: Any) -> bool:
    """The other side lets things happen until ``seat`` is to move or its own turn begins: whether that turned up something ``seat``
    did not know."""
    shown = False
    while n.over is None and n.ask.seat != seat and n.ask.kind != "main":
        Y.take(n, Y.PASS if n.ask.kind == "respond" else sense.quick(n, rng), seat)
        shown = shown or n.shown
    return shown


def loosely(n: Duel, seat: int, rng: Any, heat: float) -> Move:
    """What the quick player might do here, the more surprising the greater the ``heat``."""
    listed = worth_trying(n, seat, Y.moves(n)) if n.ask.kind == "main" else n.ask.moves
    if len(listed) == 1:
        return listed[0]
    best, top = listed[0], -99.0
    for m, v in zip(listed, sense.look(n, listed)):
        s = sense.lean(n, seat, m, v) + heat * rng.random()
        if s > top:
            best, top = m, s
    return best


def gift(n: Duel) -> Optional[Move]:
    """A card in the hand of whoever is to move that only draws, if it may be played now: it goes before anything else, for what it draws
    may change the rest."""
    me = n.ask.seat
    for c in n.hand[me]:
        if n.name[c] in GIFTS and len(n.deck[me]) > 6 and ("play", c, ()) in Y.moves(n):
            return ("play", c, ())
    return None


def follow(world: Duel, seat: int, start: Line, rng: Any, how: Callable[[Duel], Optional[Move]]) -> tuple[Line, Duel, bool]:
    """``start`` and then what ``how`` says until it says nothing, as long as the turn is ``seat``'s and nothing was turned up; where
    that leads when the other side lets it happen, and whether ``seat`` could go on from there without looking again."""
    n, line = world.copy(), []
    goes_on = True
    while goes_on and len(line) < MOST:
        m = start[len(line)] if len(line) < len(start) else how(n)
        if m is not None and (m == END or m[0] == "set" and n.name[m[1]] in GIFTS):
            m = gift(n) or m
        if m is None or m not in Y.moves(n, every=True):
            break
        Y.take(n, m)
        line.append(m)
        shown = n.shown
        shown = waved(n, seat, rng) or shown
        goes_on = not shown and n.over is None and n.ask.seat == seat and n.turn == world.turn
    return tuple(line), n, goes_on


def sure(d: Duel, seat: int) -> Line:
    """A line that wins this turn whatever is hidden and whatever they answer, up to the first answer or hidden card on which it hangs how
    it goes on; empty when none was found."""
    if d.active != seat or d.ask is None or d.ask.seat != seat:
        return ()
    return win.winning(d, HARD.sees)[0] or ()


def dead(d: Duel, line: Line, nodes: int) -> bool:
    """Whether this line ends the turn although the other side wins next turn with what lies open."""
    me = d.ask.seat
    here, hidden, pool = win.veiled(d, me)
    here.plain = True
    search = win.Search(me, me, d.turn, nodes, hidden, pool)
    for m in line:
        if m[0] == "end":
            return search.lost(here)
        if m not in Y.moves(here, every=True):
            return False
        after = search.unanswered(here, m)
        if after is None or after.over is not None or after.ask.seat != me:
            return False
        here = after
    return False


def grown(d: Duel, seat: int, world: Duel, rng: Any, late: Callable[[], bool], met: set) -> list[tuple[float, Line]]:
    """Turns built move by move, each move tried with the turn ended right after it, so that doing one thing and stopping is among them:
    how good each is, in a few deals, and the line. Those that lead where one in ``met`` did are left out."""
    seeds = [rng.getrandbits(60) for _ in range(LOOKS)]
    found: list[tuple[float, Line]] = []
    good: dict = {}  # by where a line leads

    def stop(n: Duel) -> Move:
        return END if n.ask.kind == "main" else sense.quick(n, rng)

    def tried(start: Line) -> float:
        line, n, _ = follow(world, seat, start, rng, stop)
        k = win.key(n)
        if not line or k in good:
            return -1.0
        good[k] = sum([fares(d, seat, line, s) for s in seeds]) / LOOKS
        if k not in met:
            met.add(k)
            found.append((good[k], line))
        return good[k]

    best = tried(())
    stems: list[Line] = [()]
    while stems and not late():
        longer: list[tuple[float, Line]] = []
        for stem in stems:
            made, n, goes_on = follow(world, seat, stem, rng, lambda n: None)
            if made != stem or not goes_on:
                continue
            for m in worth_trying(n, seat, Y.moves(n)) if n.ask.kind == "main" else n.ask.moves:
                if m != END and not late():
                    longer.append((tried((*stem, m)), (*stem, m)))
        longer.sort(key=lambda x: -x[0])
        stems = [stem for value, stem in longer[:STEMS] if value >= best - SLACK]
        best = max([best] + [value for value, _ in longer])
    return found


def turns(d: Duel, seat: int, rng: Any, count: int, late: Callable[[], bool], sampled: int = 120, firsts: int = 4, step: int = 150) -> list[Line]:
    """Up to ``count`` ways to go on from here that come to different things, the bot's own first."""
    if d.ask.kind == "main" and d.phase != "battle" and (first_of_all := gift(d)) is not None:
        return [(first_of_all,)]
    world = dealt(d, seat, rng)
    found: list[Line] = []
    met: set = set()
    first = choices(d, seat, rng, FIRST, late)
    mind = Mind(tries=step)
    for m in first[:firsts]:
        line, n, _ = follow(world, seat, (m,), rng, lambda n: think(n, seat, rng, mind))
        if line and win.key(n) not in met:
            met.add(win.key(n))
            found.append(line)
        if late():
            break
    if len(first) == 1:
        return found
    more = grown(d, seat, world, rng, late, met) if d.ask.kind == "main" else []
    seeds = [rng.getrandbits(60) for _ in range(LOOKS)]
    for i in range(sampled):
        if late():
            break
        heat = (0.4, 1.5, 3.0)[i % 3]
        line, n, _ = follow(world, seat, (), rng, lambda n: loosely(n, seat, rng, heat))
        if line and win.key(n) not in met:
            met.add(win.key(n))
            more.append((sum([fares(d, seat, line, s) for s in seeds]) / LOOKS, line))
    more.sort(key=lambda x: -x[0])
    return standing(d, found + [line for _, line in more[:max(0, count - len(found))]])


def standing(d: Duel, lines: list[Line]) -> list[Line]:
    """Those that do not leave the other side a win that lies open; where all do, a way out if one is found."""
    if d.ask.kind != "main":
        return lines
    good = [line for line in lines if not dead(d, line, SIGHT)]
    if good:
        return good
    way = win.escape(d, HARD.sees)
    return lines if way is None else [(*way, END)]


def fares(d: Duel, seat: int, line: Line, seed: int, ahead: int = 3, given: Callable[[Duel], Optional[Move]] = lambda n: None) -> float:
    """``seat``'s chance ``ahead`` turns from now, in the deal ``seed`` makes, when it makes ``line`` and both sides play on. Where
    the other side answers, or the deal has no such move, ``seat`` goes on by itself. ``given``: an answer that nobody has to give,
    and that ``line`` therefore leaves out."""
    rng = random.Random(seed)
    n = dealt(d, seat, rng)
    again, left = 0.0, list(line)
    while left and n.over is None and n.ask.seat == seat:
        m = left[0] if left[0] in Y.moves(n, every=True) else given(n)
        if m is None:
            break
        if m == left[0]:
            left.pop(0)
        Y.take(n, m)
        if not let(n, seat, rng):
            break
        if not left and m[0] in CHOOSES:
            again = AGAIN * len(n.hand[seat])
    sense.play_out(n, rng, d.turn + ahead)
    chance = judge.chance(n, seat)
    return chance / (chance + (1 - chance) * math.exp(-again))
