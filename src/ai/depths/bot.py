"""The Depths opponents. Both think the same way (``think.py``); Regular looks at less
and does not play its lines on.

A plan is kept while nothing new is learnt; after a shot, a look or a card played, the bot plans the rest of its turn
again from what it then sees. ``clock`` is set at the table, where a person waits: the bot then plays the best line it
has once ``seconds`` are up. A measured match has no clock and always plays the same.
"""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.depths.port import SIDE, DepthsGame
from src.ai.depths.think import Effort, Thinker
from src.engine import depths_core as C

LEARNS = ("fire", "look", "play")


@dataclass(frozen=True)
class Level:
    effort: Effort
    seconds: float


LEVELS = {"regular": Level(Effort(beam=2, ends=2, worlds=1, steps=6), 1.0),
          "hard": Level(Effort(beam=8, ends=12, worlds=3, steps=10, lines=6, tries=90, ahead=3), 3.0)}


class Bot:
    def __init__(self, seat: str, level: str, rng: random.Random):
        self.level = LEVELS[level]
        self.thinker = Thinker(SIDE[seat], self.level.effort, rng)
        self.clock: Optional[Callable[[], float]] = None
        self.plan: list[C.Move] = []

    def decide(self, game: DepthsGame, decision: Decision, port: GamePort) -> Action:
        sea = game.sea
        if decision.kind == "block":
            self.plan = []
            return port.action(sea, self.thinker.answer(sea, self._late()))
        if not self.plan or self.plan[0] not in C.moves(sea):
            self.plan = self.thinker.turn(sea, self._late())
        move = self.plan.pop(0)
        if move.kind in LEARNS:
            self.plan = []
        return port.action(sea, move)

    def _late(self) -> Callable[[], bool]:
        if self.clock is None:
            return lambda: False
        clock, end = self.clock, self.clock() + self.level.seconds
        return lambda: clock() >= end
