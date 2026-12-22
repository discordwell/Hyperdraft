"""How the bot decides: one ``Mind`` a seat, asked for its next move on the true floor.

It never reads what its seat cannot see: every plan is made on a copy with the hidden cards dealt again (``redeal``).
A plan is kept until something is turned up, then it thinks again.
"""
from __future__ import annotations

import random
from typing import Callable, Optional

from src.ai.finance import search as S
from src.ai.finance.worth import WEIGHTS, WON, Weights, worth
from src.engine import finance_core as C
from src.engine.finance_core import Floor, Move

LEVELS = {
    "regular": S.Level(width=2, nodes=60, answers=0, answer_nodes=0, worlds=1),
    "quick": S.Level(width=4, nodes=140, answers=0, answer_nodes=0, worlds=1),
    "hard": S.Level(width=6, nodes=500, answers=8, answer_nodes=90, worlds=2),
}


class Mind:
    def __init__(self, seat: int, level: S.Level, rng: random.Random, weights: Weights = WEIGHTS, no_debt: bool = False):
        self.seat, self.level, self.rng, self.w, self.no_debt = seat, level, rng, weights, no_debt
        self.queue: list[Move] = []

    def move(self, f: Floor, clock: Optional[Callable[[], bool]] = None) -> Move:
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
            self.queue = self._blocks(f)
        else:
            self.queue = self._turn(f, clock)
        return self.queue.pop(0)

    def _world(self, f: Floor) -> Floor:
        world = f.copy()
        S.redeal(world, self.seat, self.rng)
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
        return [("swap", cid) for cid, _ in hand if cid not in keep] + [("keep",)]

    def _pick(self, f: Floor) -> Move:
        quick = S.Level(width=2, nodes=30, answers=0, answer_nodes=0, worlds=1)

        def value(i: int) -> float:
            g = f.copy()
            C.apply(g, ("pick", i))
            return S.plan(g, self.seat, quick, self.w, no_debt=self.no_debt)[0].value

        return ("pick", max(range(len(f.ask.options)), key=value))

    def _blocks(self, f: Floor) -> list[Move]:
        """The sensible blocks, and every change of one of them, played out on a copy."""
        base = S.best_blocks(f, self.w)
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

        def value(blocks: dict[str, str]) -> float:
            g = world.copy()
            g.blocks = dict(blocks)
            C._resolve(g)
            return worth(g, self.seat, self.w)

        best = max(tried, key=value)
        return [("block", b, a) for a, b in best.items() if a not in f.blocks] + [("done",)]

    def ranked(self, f: Floor, clock: Optional[Callable[[], bool]] = None) -> list[S.Line]:
        """The lines worth playing for the rest of this turn, best first: by where they end, and at the levels that
        look at answers, by where the other side's own best turn leaves them."""
        level = self.level
        lines = S.plan(self._world(f), self.seat, level, self.w, no_debt=self.no_debt, clock=clock)
        if not level.answers or lines[0].floor.winner is not None:
            return lines
        short = lines[:level.answers] + [line for line in lines[level.answers:] if line.safe]
        total = [-S.STEP * len(line.moves) * level.worlds for line in short]
        for _ in range(level.worlds):
            deal = self.rng.getrandbits(32)            # every line meets the same hand, or luck decides between them
            for i, line in enumerate(short):
                g = line.floor.copy()
                S.redeal(g, self.seat, random.Random(deal))
                total[i] += S.answered(g, self.seat, level, self.w)
            if clock is not None and clock():
                break
        if max(total) < -WON / 2:                      # lost whatever it does: it still plays its best turn
            return sorted(short, key=lambda line: -line.value)
        order = [short[i] for i in sorted(range(len(short)), key=lambda i: (-total[i], i))]
        return self._played(order[:level.finals], clock) + order[level.finals:] if level.finals else order

    def _played(self, lines: list[S.Line], clock: Optional[Callable[[], bool]]) -> list[S.Line]:
        """``lines`` by how often they win when both sides play on to the end, all on the same deals; the worse half
        drops out each time."""
        won, alive = [0.0] * len(lines), list(range(len(lines)))
        out: list[int] = []
        rounds, played = max(1, (len(lines) - 1).bit_length()), 0
        for n in range(1, rounds + 1):
            while played < self.level.matches * n // rounds:
                deal = self.rng.getrandbits(32)
                for i in alive:
                    g = lines[i].floor.copy()
                    S.redeal(g, self.seat, random.Random(deal))
                    C.apply(g, ("end",))
                    won[i] += S.play_out(g, self.seat, self.level.turns, self.w)
                played += 1
                if clock is not None and clock():
                    break
            alive.sort(key=lambda i: (-won[i], i))
            keep = len(alive) if n == rounds else (len(alive) + 1) // 2
            alive, out = alive[:keep], alive[keep:] + out
        return [lines[i] for i in alive + out]

    def _turn(self, f: Floor, clock) -> list[Move]:
        best = self.ranked(f, clock)[0]
        moves: list[Move] = []
        g = f.copy()
        for step in best.moves:
            for move in step:
                moves.append(move)
                if move[0] == "fight" or C.turns_up(g, move):
                    return moves               # something will be shown: think again then
                C.apply(g, move)
        return moves + ([("end",)] if best.floor.winner is None else [])
