"""Which test plays which question of `src/wiki/about/<game>.py`."""
from __future__ import annotations

from collections import defaultdict

from src.wiki import about

PLAYED: dict[str, set[str]] = defaultdict(set)


def plays(game: str, *asks: str):
    """The test under it plays the answers to these questions."""
    def keep(test):
        PLAYED[game].update(asks)
        return test
    return keep


def unplayed(game: str) -> tuple[list[str], list[str]]:
    """What nothing plays, and what is played and not asked any more."""
    asked = {a.ask for a in about.read(game)}
    return sorted(asked - PLAYED[game]), sorted(PLAYED[game] - asked)
