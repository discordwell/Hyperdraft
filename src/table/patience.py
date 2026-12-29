"""The clock a bot at the table thinks by."""
from __future__ import annotations

import math
import time
from typing import Any, Callable, Optional

SECONDS = {"regular": 1.5, "hard": 4.0}


class Patience:
    """A bot stops thinking about a move once its level's seconds have gone by on this clock. A person waits for the
    whole of its turn and not for one move, so the clock runs faster the longer they have waited: the first move has
    most of its seconds and each one after it less. Twenty moves of 3 seconds take 11 on Hard and not 60."""

    def __init__(self, level: str):
        self.seconds = SECONDS.get(level, SECONDS["hard"])
        self.begin()

    def begin(self) -> None:
        """The person has moved and begins to wait."""
        self.since = time.monotonic()

    def __call__(self) -> float:
        waited = (time.monotonic() - self.since) / self.seconds
        return self.seconds * math.expm1(min(waited, 99.0))


def on_the_clock(bot: Any, clock: Optional[Callable[[], float]]) -> Any:
    """``bot``, which goes by ``clock`` from now on if it looks at one at all; None: it thinks as far as it is told to, and not as long."""
    if hasattr(bot, "clock"):
        bot.clock = clock
    return bot
