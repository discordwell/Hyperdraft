"""The Depths opponents. Both think the same way (``think.py``); Regular looks at less, does not play its lines on, and
sees a win this turn that nothing can stop only when it is not hard to find (``wins``). Without that much its Wolfpack
never fires its volley: each shot of it is a poorer place until the last.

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
SMALL = 0.25  # seconds for the answer to a shot that does 1 damage: whoever fires waits for it, and has more of them. Whether
              # its Flagship outlives the turn is looked into for as long as it takes, up to the level's seconds


@dataclass(frozen=True)
class Level:
    effort: Effort
    seconds: float


LEVELS = {"regular": Level(Effort(beam=2, ends=2, worlds=1, steps=6, wins=80), 1.0),
          "hard": Level(Effort(beam=8, ends=12, worlds=3, steps=10, lines=6, tries=90, ahead=3, wins=6000, sight=3000, finish=200, bared=0.08), 3.0)}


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
            small, seconds = sea.shot_reach(sea.boats[sea.shot.target].depth) <= 1, self.level.seconds
            return port.action(sea, self.thinker.answer(sea, self._late(SMALL if small else seconds), self._late(seconds)))
        if not self.plan or self.plan[0] not in C.moves(sea):
            self.plan = self._turn(sea)
        move = self.plan.pop(0)
        if move.kind in LEARNS:
            self.plan = []
        return port.action(sea, move)

    def _turn(self, sea: C.Sea) -> list[C.Move]:
        seconds = self.level.seconds
        soon, late, last = self._late(0.3 * seconds), self._late(0.8 * seconds), self._late(seconds)
        sure = self.thinker.sure(sea, soon) if self.level.effort.wins else None
        return [sure] if sure is not None else self.thinker.turn(sea, late, last)

    def _late(self, seconds: float) -> Callable[[], bool]:
        if self.clock is None:
            return lambda: False
        clock, end = self.clock, self.clock() + seconds
        return lambda: clock() >= end
