"""Finance's bot at the table: a ``Mind`` behind the call every bot answers, ``decide(game, decision, port)``."""
from __future__ import annotations

import random
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.port import SEATS, move_id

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
