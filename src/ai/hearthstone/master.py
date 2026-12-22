"""The strongest player we have: whole turns looked for with the judge, then tried out against hands the enemy may hold.

``plans`` searches the seat's own turn as ``bot`` does, but by what ``judge`` has learned. ``carried_on`` plays a dealt
world on with a quick player on both sides for a few turns and asks the judge who stands better: far less left to luck
than the end of a whole match, and quicker. ``Master`` spreads its tries over the plans, most on those that are close.
"""
from __future__ import annotations

import random
import time
from dataclasses import dataclass
from typing import Callable, Optional

from src.ai.hearthstone.bot import _digest, moves, toss
from src.ai.hearthstone.judge import Judge
from src.engine.hearthstone_core import Game, Illegal, Move

END = Move("end")
OPEN = 0.12  # what mana still unspent after a surprise is worth, each, up to three
ENOUGH = 0.01  # a move has to better the position by this much


class _Line:
    __slots__ = ("game", "moves", "score")

    def __init__(self, game: Game, moves: tuple[Move, ...], score: float):
        self.game, self.moves, self.score = game, moves, score


def plans(root: Game, me: int, judge: Judge, width: int, nodes: int, known: Optional[frozenset],
          late: Callable[[], bool] = lambda: False) -> list[_Line]:
    """Ways to play ``me``'s turn on from ``root``, best first, each up to the first thing it turns up."""
    front = [_Line(root, (), judge.value(root, me, known))]
    done = [front[0]] if root.ask is None else []
    seen, left = {_digest(root)}, nodes
    while front and left > 0:
        found = []
        for line in front:
            for mv in moves(line.game):
                if mv.kind == "end":
                    continue
                if left <= 0 or not left & 31 and late():
                    left = 0
                    break
                left -= 1
                g = line.game.clone()
                g.do(mv)
                key = _digest(g)
                if key in seen:
                    continue
                seen.add(key)
                more, score = line.moves + (mv,), judge.value(g, me, known)
                next_ = _Line(g, more, score)
                if g.over:
                    if g.winner == me:
                        return [next_]
                    done.append(next_)
                elif g.blind:
                    if g.active == me:
                        next_.score += OPEN * min(3, g.sides[me].mana)
                    done.append(next_)
                else:
                    if g.ask is None:
                        done.append(next_)
                    if g.seat == me:
                        found.append(next_)
            if left <= 0:
                break
        found.sort(key=lambda x: -x.score)
        front = found[:width]
    done.sort(key=lambda x: -x.score)
    return done


def turns(world: Game, me: int, judge: Judge, most: int, width: int, nodes: int,
          late: Callable[[], bool] = lambda: False) -> list[tuple[Move, ...]]:
    """The best few ways to play ``me``'s turn in ``world``, a deal of what is hidden, best first, each with the turn's
    end unless it turns something up first, which may change what follows."""
    s = world.sides[me]
    known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
    out = []
    for line in plans(world, me, judge, width, nodes, known, late)[:most]:
        g = line.game
        goes_on = g.over or line.moves and g.blind or g.active != me or g.ask is not None
        out.append(line.moves if goes_on else line.moves + (END,))
    return out


def keeps(game: Game, me: int) -> list[tuple[Move, ...]]:
    """Ways to answer the mulligan: the usual one, that with one card more or less put back, and the whole hand kept."""
    usual = frozenset(toss(game, me))
    wanted = [usual, *(usual ^ {c.id} for c in game.sides[me].hand), frozenset()]
    now = frozenset(game.tossed)
    return [tuple(Move("toss", id) for id in sorted(back ^ now)) + (Move("done"),) for back in dict.fromkeys(wanted)]


def tried(game: Game, me: int, line: tuple[Move, ...], judge: Judge, ahead: int, seed: int) -> float:
    """``me``'s chance after ``line`` in the deal ``seed`` makes of what is hidden, ``ahead`` turns on. Where the deal has
    no such move, the quick player goes on from there."""
    from src.ai.hearthstone.port import redeal
    g = game.clone()
    redeal(g, me, random.Random(seed))
    for mv in line:
        if g.over or g.seat != me:
            break
        try:
            g.do(mv)
        except Illegal:
            break
        if mv.kind == "end":
            ahead -= 1
    return judge.chance(g, me) if g.over else carried_on(g, me, judge, ahead)


def quick_turn(g: Game, judge: Judge) -> Game:
    """The seat to act plays its turn, or answers what it is asked, up to where it would end the turn."""
    me = g.active
    while not g.over and g.active == me:
        seat = g.seat
        asked = g.ask is not None
        best, top = None, -1e9 if asked else judge.value(g, seat) + ENOUGH
        for mv in moves(g):
            if mv.kind == "end":
                continue
            after = g.clone()
            after.do(mv)
            worth = judge.value(after, seat)
            if worth > top:
                best, top = after, worth
        if best is None:
            break
        g = best
    return g


def carried_on(g: Game, me: int, judge: Judge, turns: int) -> float:
    """``me``'s chance after ``turns`` more turns of either side, the one running included. Uses ``g`` up."""
    while g.phase == "mulligan":
        for id in toss(g, g.active):
            g.do(Move("toss", id))
        g.do(Move("done"))
    while True:
        g = quick_turn(g, judge)
        turns -= 1
        if g.over or turns <= 0:
            mover = g.active
            chance = judge.chance(g, mover)
            return chance if mover == me else 1.0 - chance
        g.end_turn()
        if g.over:
            return judge.chance(g, me)


@dataclass(frozen=True)
class Effort:
    lines: int = 8  # plans tried out
    tries: int = 240  # worlds played on, over all plans
    ahead: int = 4  # turns of either side
    width: int = 14
    nodes: int = 1400


class Master:
    """``decide(game, decision, port)`` for one seat, as the bots."""

    def __init__(self, seat: int, effort: Effort, rng: random.Random, judge: Judge):
        self.seat, self.effort, self.rng, self.judge = seat, effort, rng, judge
        self.clock = None
        self.queue: list[Move] = []
        self.turn = -1
        self.asked, self.changed, self.time = 0, 0, 0.0

    def pick(self, game: Game) -> tuple[Move, ...]:
        from src.ai.hearthstone.port import redeal
        me, e = self.seat, self.effort
        world = game.clone()
        redeal(world, me, self.rng)
        lines = keeps(game, me) if game.phase == "mulligan" else turns(world, me, self.judge, e.lines, e.width, e.nodes)
        if len(lines) == 1 or not e.tries:
            return lines[0]
        total, count, alive = [0.0] * len(lines), [0] * len(lines), list(range(len(lines)))
        rounds = (len(lines) - 1).bit_length()
        for r in range(rounds):
            for _ in range(max(1, e.tries // rounds // len(alive))):
                deal = self.rng.getrandbits(40)
                for i in alive:
                    total[i] += tried(game, me, lines[i], self.judge, e.ahead, deal)
                    count[i] += 1
            alive.sort(key=lambda i: -total[i] / count[i])
            alive = alive[:(len(alive) + 1) // 2] if r < rounds - 1 else alive
        self.asked += 1
        self.changed += alive[0] != 0
        return lines[alive[0]]

    def move(self, game: Game) -> Move:
        if game.phase == "mulligan" and not self.effort.tries:
            wanted = [i for i in toss(game, self.seat) if i not in game.tossed]
            return Move("toss", wanted[0]) if wanted else Move("done")
        legal = game.legal()
        if len(legal) == 1:
            return legal[0]
        if self.turn != game.turn:
            self.queue, self.turn = [], game.turn
        if self.queue and self.queue[0] in legal:
            return self.queue.pop(0)
        began = time.process_time()
        line = self.pick(game)
        self.time += time.process_time() - began
        self.queue = list(line[1:])
        return line[0] if line else legal[0]
