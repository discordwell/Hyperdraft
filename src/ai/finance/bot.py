"""Finance's bot at the table: a ``Mind`` behind the call every bot answers, ``decide(game, decision, port)``."""
from __future__ import annotations

import random
import time
from dataclasses import replace
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.port import PORT, SEATS, move_id
from src.engine import finance_core as C

TIERS = ("regular", "hard")
CEILING_S = {"regular": 0.8, "hard": 2.5}


class Bot:
    """``clock`` is set by the table: then a plan stops growing at the tier's ceiling."""

    clock: Optional[Callable[[], float]] = None

    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        self.seat, self.difficulty = seat, difficulty
        self.mind = Mind(SEATS.index(seat), LEVELS[difficulty], rng)

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        late = None
        if self.clock is not None:
            clock, until = self.clock, self.clock() + CEILING_S[self.difficulty]
            late = lambda: clock() > until  # noqa: E731
        wanted = move_id(self.mind.move(game, late))
        return next(a for a in port.legal(game, decision) if a.id == wanted)

    def lines(self, game: Any, seconds: float, most: int = 8) -> list[tuple[Action, ...]]:
        """The best few ways to play from here as the search has them, best first, each up to the first thing it turns up.
        They are not played on here: who asks does that."""
        world = game.copy()
        PORT.redeal(world, self.seat, self.mind.rng)
        if game.phase != "main" or game.ask is not None:  # the whole opening hand, or all the blocks, as one line
            mind = Mind(self.mind.seat, self.mind.level, self.mind.rng)
            until = time.monotonic() + seconds
            return [self._spelled(world, [mind.move(world, lambda: time.monotonic() > until)] + mind.queue)]
        until = time.monotonic() + seconds
        start = world.copy()
        for cid in world.sent:                         # somebody is lined up already: the search sends them itself
            C.apply(start, ("back", cid))
        search = Mind(self.mind.seat, replace(self.mind.level, tries=0), self.mind.rng)
        found = [self._told(world, line) for line in search.ranked(start, lambda: time.monotonic() > until)]
        return list(dict.fromkeys(found))[:most]

    @staticmethod
    def _told(world: Any, line: Any) -> tuple[Action, ...]:
        moves = [move for step in line.moves for move in step] + [("end",)]
        stay = [("back", cid) for cid in world.sent if ("send", cid) not in moves]
        return Bot._spelled(world, stay + [move for move in moves if move[0] != "send" or move[1] not in world.sent])

    @staticmethod
    def _spelled(world: Any, moves: list[Any]) -> tuple[Action, ...]:
        g, told = world.copy(), []
        g.quiet = True                                 # told as it goes when no face-down order springs
        for move in moves:
            wanted = move_id(move)
            here = next((a for a in PORT.legal(g, PORT.decision(g)) if a.id == wanted), None)
            if here is None:
                break
            told.append(here)
            if here.chance or move[0] == "fight" or C.apply(g, move) is not None or g.winner is not None:
                break
        return tuple(told)
