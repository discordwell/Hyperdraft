"""How the bot decides: one ``Mind`` a seat, asked for its next move on the true floor.

Regular looks through its turn some steps at a time, and on from where they have brought it until nothing betters its place;
it never looks past the turn's end, and it blocks by a simple rule. Hard first looks for a win that is sure (``win``), whatever is
hidden and whatever the other side does. Where there is none it plays its best few turns on, in many deals of what is hidden
and for the next turns of both sides, and takes the one that leaves it best and does not leave them such a win. Where the clock
cuts that short, it looks on from where the line has brought it, as Regular does.

It never reads what its seat cannot see: every plan is made on a copy with the hidden cards dealt again (``redeal``).
A plan is kept until something is turned up, then it thinks again.
"""
from __future__ import annotations

import random
from dataclasses import replace
from typing import Callable, Optional

from src.ai.finance import search as S, win as W
from src.ai.finance.judge import JUDGE, WON, Judge, chance
from src.engine import finance_core as C
from src.engine.finance_core import Floor, Move

LEVELS = {
    "regular": S.Level(width=5, nodes=S.LEAST, looks=20),
    "hard": S.Level(width=6, nodes=500, lines=8, tries=240, ahead=4, worlds=3, sure=8000),
}


class Mind:
    def __init__(self, seat: int, level: S.Level, rng: random.Random, judge: Judge = JUDGE, no_debt: bool = False):
        self.seat, self.level, self.rng, self.judge, self.no_debt = seat, level, rng, judge, no_debt
        self.queue: list[Move] = []
        self.turn, self.looked = 0, 0                  # the turn it is in, and how often it has looked in it
        self.been: set[tuple] = set()                  # where it has stood in this turn (``look``)
        self.paid: set[str] = set()                    # the Traders it has repaid in it
        self.slept: dict[str, set[str]] = {}           # by the id of a face-down order: what it has seen go by over it that did not wake it
        self.over: tuple[str, set[str]] = ("", set())  # what its last move was to such an order, and those that lay there

    def move(self, f: Floor, clock: Optional[Callable[[], bool]] = None) -> Move:
        if f.turn != self.turn:
            self.turn, self.looked, self.been, self.paid = f.turn, 0, set(), set()
        lie = {h.id for h in f.seats[1 - self.seat].hidden}
        moment, lay = self.over
        if moment and lay <= lie:                      # none of them sprang
            for cid in lay:
                self.slept.setdefault(cid, set()).add(moment)
        move = self._next(f, clock)
        self.over = C.moment(f, move), lie
        if f.phase == "main" and f.active == self.seat:
            self.been.add(W.look(f, self.seat))
            if move[0] == "repay":
                self.paid.add(move[1])
        return move

    def _next(self, f: Floor, clock: Optional[Callable[[], bool]]) -> Move:
        if self.queue:
            move = self.queue.pop(0)
            if any(m == move for m, _ in C.legal(f)):
                return move
            self.queue = []
        if f.ask is not None:
            return self._pick(f)
        if f.phase == "deal":
            self.queue = self._opening(f)
        elif f.phase == "block":
            self.queue = self._blocks(f, clock)
        else:
            self.queue = self._turn(f, clock)
        return self.queue.pop(0)

    def _world(self, f: Floor) -> Floor:
        world = f.copy()
        S.redeal(world, self.seat, self.rng, self.slept)
        return world

    def _opening(self, f: Floor) -> list[Move]:
        """Keep what can be played in the first turns, and one dearer card if the rest is cheap; swap the others."""
        hand = sorted(f.seats[self.seat].hand, key=lambda c: (c[1].cost, c[0]))
        keep: list[str] = []
        names: set[str] = set()
        for cid, card in hand:
            if card.kind == C.TRADER and card.cost <= 3 or (card.cost <= 2 and card.kind in (C.FIXTURE, C.HIDDEN)):
                if names.isdisjoint({card.name}) or card.cost <= 2:
                    keep.append(cid)
                    names.add(card.name)
        if len(keep) >= 3:
            rest = [c for c in hand if c[0] not in keep and c[1].cost <= 4]
            keep += [c[0] for c in rest[:1]]
        return [("swap", cid) for cid, _ in hand if (cid in keep) == (cid in f.sent)] + [("keep",)]  # it turns a card marked before back

    def _pick(self, f: Floor) -> Move:
        quick = S.Level(width=2, nodes=30)

        def value(i: int) -> float:
            g = f.copy()
            C.apply(g, ("pick", i))
            return S.plan(g, self.seat, quick, self.judge, self.no_debt)[0].value

        return ("pick", max(range(len(f.ask.options)), key=value))

    def _blocks(self, f: Floor, clock: Optional[Callable[[], bool]]) -> list[Move]:
        """The sensible blocks. A level that plays on also tries every change of one of them on a copy, and plays the best on."""
        base = S.best_blocks(f)
        if not self.level.tries:
            return self._blocked(f, base)
        tried = [base, {}]
        mine = [b.id for b in f.seats[self.seat].floor]
        for a in f.sent:
            for b in mine:
                if f.can_block(f.find(b), f.find(a)):
                    changed = {x: y for x, y in base.items() if x != a and y != b}
                    tried.append({**changed, a: b})
            if a in base:
                tried.append({x: y for x, y in base.items() if x != a})
        world = self._world(f)

        def after(g: Floor, blocks: dict[str, str]) -> Floor:
            g.blocks = dict(blocks)
            C._resolve(g)
            return g

        tried = list({tuple(sorted(blocks.items())): blocks for blocks in tried}.values())
        seen = sorted(((S.ended(after(world.copy(), blocks), self.seat, self.judge), i) for i, blocks in enumerate(tried)), reverse=True)
        if len(tried) > 1:
            seen = seen[:self.level.lines]
            order = self._played([v for v, _ in seen], lambda g, i: after(g, tried[seen[i][1]]), f, clock)
            seen = [seen[i] for i in order]
        return self._blocked(f, tried[seen[0][1]])

    @staticmethod
    def _blocked(f: Floor, blocks: dict[str, str]) -> list[Move]:
        return [("block", b, a) for a, b in blocks.items() if a not in f.blocks] + [("done",)]

    def ranked(self, f: Floor, clock: Optional[Callable[[], bool]] = None) -> list[S.Line]:
        """The lines worth playing for the rest of this turn, best first: by where they end, and at the levels that play
        on, by how that goes. A win that is sure stands alone."""
        level = self.level
        if level.sure:
            win = W.winning(f, self.seat, level.sure, clock)
            if win is not None:
                return [S.Line(tuple(win), f, WON, sure=True)]
        deals = level.worlds if f.seats[1 - self.seat].hidden else 1
        each = replace(level, nodes=level.nodes // deals)
        found: dict[tuple, S.Line] = {}
        for _ in range(deals):
            world = self._world(f)
            for line in S.plan(world, self.seat, each, self.judge, self.no_debt, clock, self.been, self.paid)[:max(1, level.lines)]:
                line = S.plain(world, line, self.seat, self.judge)
                kept = line.moves[:line.cut] if line.cut else line.moves + (("end",),)
                if kept not in found or found[kept].value < line.value:
                    found[kept] = line
        lines = sorted(found.values(), key=lambda x: -x.value)
        if level.sure:
            lines = self._standing(f, lines, clock)
        if not level.tries or len(lines) == 1 or lines[0].floor.winner is not None and not lines[0].cut:
            return lines
        lines = lines[:level.lines]

        def after(g: Floor, i: int) -> Floor:
            line = lines[i]
            for step in line.moves[:line.cut] if line.cut else line.moves:
                if g.winner is not None or not S.take(g, step):
                    break                              # in this deal it cannot be done: the quick player goes on from here
            else:
                if not line.cut and g.winner is None:
                    C.apply(g, ("end",))
            return g

        return [lines[i] for i in self._played([line.value for line in lines], after, f, clock)]

    def _standing(self, f: Floor, lines: list[S.Line], clock: Optional[Callable[[], bool]]) -> list[S.Line]:
        """Those of the lines after which nothing in sight is found to kill it, or others that do as much; all, where none does."""
        me, sight, care = self.seat, [W.blind(f, self.seat)], self.level.sure // 8
        shelter = W.Shelter(me, self.level.sure, W.unseen_orders(f, me), care, clock)
        held = [line for line in lines if shelter.holds(sight, list(line.moves))]
        if held:
            return held
        world = self._world(f)
        shelter.nodes = self.level.sure
        for steps in shelter.lines(sight, self.level.lines):
            g = world.copy()
            if all([S.take(g, step) for step in steps]):
                held.append(S.Line(tuple(steps), g, S.ended(g, me, self.judge)))
        if not held:
            return lines
        held.sort(key=lambda x: -x.value)
        best = held[0]                                 # it lives: what else there is to do that leaves it so
        for more in S.plan(best.floor, me, S.Level(width=2, nodes=60), self.judge, self.no_debt)[:self.level.lines]:
            if more.moves and shelter.holds(sight, list(best.moves + more.moves)):
                held.append(S.Line(best.moves + more.moves, more.floor, more.value))
        return sorted(held, key=lambda x: -x.value)

    def _played(self, seen: list[float], after: Callable[[Floor, int], Floor], f: Floor,
                clock: Optional[Callable[[], bool]]) -> list[int]:
        """The numbers of some ways to go on from ``f``, best first, by the chance they leave when both sides play on, all on
        the same deals; the worse half drops out each time. ``after(copy, i)`` makes the ``i``-th. What the judge has ``seen``
        in each counts as some of the tries, or luck would choose between two that are nearly as good."""
        n = len(seen)
        won, alive = [self.level.trust * chance(v) for v in seen], list(range(n))
        out: list[int] = []
        rounds, late = max(1, (n - 1).bit_length()), False
        for r in range(rounds):
            for _ in range(max(1, self.level.tries // rounds // len(alive))):
                deal = self.rng.getrandbits(32)        # every line meets the same hand, or luck decides between them
                for i in alive:
                    g = f.copy()
                    S.redeal(g, self.seat, random.Random(deal), self.slept)
                    won[i] += S.carry_on(after(g, i), self.seat, self.level.ahead, self.judge)
                late = clock is not None and clock()
                if late:
                    break
            alive.sort(key=lambda i: (-won[i], i))
            if late:
                break
            if r < rounds - 1:
                half = (len(alive) + 1) // 2
                alive, out = alive[:half], alive[half:] + out
        return alive + out

    def _turn(self, f: Floor, clock: Optional[Callable[[], bool]]) -> list[Move]:
        best = self.ranked(f, clock)[0]
        if best.sure:
            return [move for step in best.moves for move in step]
        self.looked += 1
        moves: list[Move] = []
        g = f.copy()
        for step in best.moves:
            for move in step:
                moves.append(move)
                if move[0] == "fight" or C.turns_up(g, move):
                    return moves               # something will be shown: think again then
                C.apply(g, move)
        short = clock is not None and clock()          # the plan stopped where the clock did, and not where nothing was left to do
        if best.floor.winner is not None or moves and self.looked < (LEVELS["regular"] if short else self.level).looks:
            return moves
        return moves + [("end",)]
