"""A whole turn at a time, for a visiting AI: the turns worth a look from here, and what comes of one of them in a deal.

``turns`` gives lines, each the moves of ``seat`` up to the end of its turn or to the first thing one of them turns up. ``fares`` deals
what is hidden, makes a line and has both sides play on. Nothing here knows more than ``seat`` does.
"""
from __future__ import annotations

import random
from dataclasses import replace
from typing import Any, Callable, Optional

from src.ai.yugioh import judge, sense, win
from src.ai.yugioh.bot import END, HARD, Mind, choices, think, worth_trying
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import Duel, Move

Line = tuple[Move, ...]

FIRST = replace(HARD, tries=200)  # for the first move of a line
MOST = 24  # moves of one line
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
        shown = waved(n, seat, rng) or shown
        if shown or n.over is not None or n.ask.seat != seat or n.turn != world.turn:
            break
    return tuple(line), n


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


def turns(d: Duel, seat: int, rng: Any, count: int, late: Callable[[], bool], sampled: int = 120, firsts: int = 4, step: int = 40) -> list[Line]:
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
    mind = Mind(tries=step)
    for m in first[:firsts]:
        add(*follow(world, seat, (m,), rng, lambda n: think(n, seat, rng, mind)))
        if late():
            break
    if len(first) == 1:
        return found
    ours = len(found)
    more: list[tuple[float, int, Line]] = []
    for i in range(sampled):
        if late():
            break
        heat = (0.4, 1.5, 3.0)[i % 3]
        line, n = follow(world, seat, (), rng, lambda n: loosely(n, seat, rng, heat))
        if add(line, n):
            more.append((0.0, len(more), line))
    del found[ours:]
    if len(more) > count - ours and not late():  # those that do best at a first look
        seeds = [rng.getrandbits(60) for _ in range(6)]
        rated = [(-sum([fares(d, seat, line, s, 3) for s in seeds]), i, line) for _, i, line in more]
        rated.sort()
        more = rated
    return standing(d, found + [line for _, _, line in more[:count - ours]])


def standing(d: Duel, lines: list[Line]) -> list[Line]:
    """Those that do not leave the other side a win that lies open; where all do, a way out if one is found."""
    if d.ask.kind != "main":
        return lines
    good = [line for line in lines if not dead(d, line, SIGHT)]
    if good:
        return good
    way = win.escape(d, HARD.sees)
    return lines if way is None else [(*way, END)]


def named(n: Duel, sure: float) -> Optional[Move]:
    """A guess at a face-down card that is right at least ``sure`` often, for whoever is to move; it costs a life they can spare."""
    me = n.ask.seat
    if n.flag("guessed", me) or n.lp[me] <= 2 * Y.GUESS_COST:
        return None
    best: Optional[Move] = None
    for cid in Y.guessable(n, 1 - me):
        for what, p in sense.odds(n, me, n.spell(cid)).items():
            if p >= sure:
                best, sure = ("guess", cid, (what,)), p
    return best


def play_on(n: Duel, rng: Any, until: int, sure: float) -> None:
    """Both sides move at once until turn ``until`` begins, and each names a face-down card that has given itself away."""
    for _ in range(400):
        if n.over is not None or n.turn >= until:
            return
        m = named(n, sure) if n.ask.kind == "main" else None
        Y.take(n, sense.quick(n, rng) if m is None else m)


def fares(d: Duel, seat: int, line: Line, seed: int, ahead: int = 3, tries: int = 0, look: int = 2, sure: float = 0.0, plain: bool = False) -> float:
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
    if tries:
        mind = Mind(tries=tries, ahead=look)
        for _ in range(200):
            if n.over is not None or n.turn >= until:
                break
            Y.take(n, think(n, n.ask.seat, rng, mind))
    if sure:
        play_on(n, rng, until, sure)
    else:
        sense.play_out(n, rng, until)
    return judge.chance(n, seat) if plain else judge.matched(n, seat)
