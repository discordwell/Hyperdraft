"""Kindling's opponent. It makes up many whole turns, most of them the quick player's (``quick.py``) with a surprise here and
there, plays each on for a few turns in deals of what is hidden, and takes the one that ends best."""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.kindling.port import SIDE, KindlingGame, move_id, redeal
from src.ai.kindling.quick import pick, play_on
from src.engine import kindling_core as C
from src.engine.kindling_core import Move, State

LONGEST = 30  # moves of one turn
Line = tuple[Move, ...]


@dataclass(frozen=True)
class Effort:
    """``turns`` made up, each played on in ``deals`` deals for ``ahead`` turns; ``odd`` is how often a move in a made-up
    turn is any legal one. ``seconds`` is the most a move may take at the table."""

    turns: int
    deals: int
    ahead: int = 2
    odd: float = 0.12
    seconds: float = 3.0


REGULAR = Effort(turns=6, deals=1, seconds=1.0)
HARD = Effort(turns=40, deals=8)


class Bot:
    def __init__(self, seat: str, effort: Effort, rng: random.Random):
        self.seat, self.effort, self.rng = seat, effort, rng
        self.clock: Optional[Callable[[], float]] = None  # at the table: gives seconds
        self._line: list[Move] = []  # what is left of the turn it chose
        self._turn = -1

    def decide(self, game: KindlingGame, decision: Decision, port: GamePort) -> Action:
        chosen = move_id(self.move(game.st))
        return next(a for a in port.legal(game, decision) if a.id == chosen)

    def move(self, st: State) -> Move:
        able = C.moves(st)
        if len(able) == 1:
            return able[0]
        if self._turn != st.turn or not self._line or self._line[0] not in able:
            self._turn, self._line = st.turn, list(self.weigh(st, self.lines(st))[0][0])
        return self._line.pop(0)

    def lines(self, st: State) -> list[Line]:
        """Ways to go on from here, each up to the first card it turns up."""
        who, kind = C.to_move(st)
        if kind != "main":
            return [(m,) for m in C.moves(st)]
        found: dict[Line, None] = {}
        for n in range(self.effort.turns):
            world = st.copy()
            redeal(world, who, self.rng)
            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float) -> Line:
        turn, cards, line = st.turn, len(st.sides[who].deck), []
        while st.winner is None and st.turn == turn and len(line) < LONGEST and C.to_move(st)[0] == who:
            move = None
            if self.rng.random() < odd:
                able = [m for m in C.moves(st) if m.kind not in ("end", "attack")]
                move = self.rng.choice(able) if able else None
            line.append(move or pick(st, self.rng))
            C.do(st, line[-1])
            if len(st.sides[who].deck) != cards:
                break
        return tuple(line)

    def weigh(self, st: State, lines: list[Line], until: Optional[float] = None) -> list[tuple[Line, float]]:
        """The lines with how they fare, best first. All meet the same deals; the worse half drops out twice."""
        if len(lines) == 1:
            return [(lines[0], 0.5)]
        if until is None and self.clock is not None:
            until = self.clock() + self.effort.seconds
        who, fared = C.to_move(st)[0], [0.0] * len(lines)
        alive, out, deals = list(range(len(lines))), [], 0
        for upto in (max(1, self.effort.deals // 4), max(1, self.effort.deals // 2), self.effort.deals):
            while deals < upto and (until is None or not deals or self.clock() < until):
                seed, deals = self.rng.getrandbits(32), deals + 1
                for i in alive:
                    fared[i] += self._fares(st, who, lines[i], seed)
            alive.sort(key=lambda i: (-fared[i], i))
            if upto < self.effort.deals and len(alive) > 3:
                half = (len(alive) + 1) // 2
                out = [(lines[i], fared[i] / deals) for i in alive[half:]] + out
                alive = alive[:half]
        return [(lines[i], fared[i] / deals) for i in alive] + out

    def _fares(self, st: State, who: int, line: Line, seed: int) -> float:
        world, rng = st.copy(), bot_rng(seed)
        redeal(world, who, rng)
        for move in line:
            if move not in C.moves(world):
                return 0.0
            C.do(world, move)
        return play_on(world, who, rng, self.effort.ahead)
