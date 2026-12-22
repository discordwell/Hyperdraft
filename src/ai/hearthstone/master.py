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
from src.engine.hearthstone_core import CARDS, Game, Move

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
                    if g.ask is None and g.active == me:
                        done.append(next_)
                    found.append(next_)
            if left <= 0:
                break
        found.sort(key=lambda x: -x.score)
        front = found[:width]
    done.sort(key=lambda x: -x.score)
    return done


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
        s = game.sides[me]
        known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
        lines = plans(world, me, self.judge, e.width, e.nodes, known)[:e.lines]
        if len(lines) == 1 or not e.tries:
            return self.whole(lines[0])
        total, tried, alive = [0.0] * len(lines), [0] * len(lines), list(range(len(lines)))
        rounds = (len(lines) - 1).bit_length()
        for r in range(rounds):
            for _ in range(max(1, e.tries // rounds // len(alive))):
                deal = self.rng.getrandbits(40)
                for i in alive:
                    w = game.clone()
                    redeal(w, me, random.Random(deal))
                    ended = False
                    for mv in self.whole(lines[i]):
                        if w.over or w.seat != me or mv not in w.legal():
                            break
                        w.do(mv)
                        if mv.kind == "end":
                            ended = True
                    total[i] += carried_on(w, me, self.judge, e.ahead - ended) if not w.over else self.judge.chance(w, me)
                    tried[i] += 1
            alive.sort(key=lambda i: -total[i] / tried[i])
            alive = alive[:(len(alive) + 1) // 2] if r < rounds - 1 else alive
        self.asked += 1
        self.changed += alive[0] != 0
        return self.whole(lines[alive[0]])

    def whole(self, line: _Line) -> tuple[Move, ...]:
        """The line with the turn's end, unless something was turned up that may change it."""
        g = line.game
        return line.moves if g.over or line.moves and g.blind or g.active != self.seat or g.ask is not None else line.moves + (END,)

    def move(self, game: Game) -> Move:
        if game.phase == "mulligan":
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
