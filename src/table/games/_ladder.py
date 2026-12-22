"""Dealing a game through its ladder registry (``src/ai/<game>/registry.py``), which already builds a seeded match."""
from __future__ import annotations

import time
from typing import Any, Callable, Optional

from src.ai.core.seeds import seed_for
from src.table.game import Dealt, Setup


def deal_from(registry: Any, setup: Setup, start: Optional[Callable[[Any], Any]] = None) -> Dealt:
    """``registry.build_match`` from the setup's decks and seed, started, with the setup's bot on every other seat."""
    labels = [setup.level if seat != setup.you else "random" for seat in (0, 1)]
    makers = [registry.BOTS[label](seed_for(setup.seed, "table bot", seat), setup.decks[seat])
              for seat, label in enumerate(labels)]
    match = registry.build_match(setup.seed, *setup.decks, *makers)
    if start is not None:
        start(match.game)
    seats = tuple(match.bots)
    bots = {pid: bot for seat, (pid, bot) in enumerate(match.bots.items()) if seat != setup.you}
    for bot in bots.values():  # a person is waiting: each thinks no longer than its ceiling
        for thinker in (bot, getattr(bot, "planner", None)):
            if hasattr(thinker, "clock"):
                thinker.clock = time.monotonic
    return Dealt(match.game, seats, bots)
