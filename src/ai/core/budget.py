"""How much a bot may think per plan.

``search_nodes`` copies of the game in the one world it searches, then its best ``replay_lines`` lines played again in
each of its other ``worlds - 1`` guesses at the hidden cards. The counts decide a measured match; at the table a clock
stops a plan at ``wall_ceiling_s`` as well, and the best line found by then is played.
"""
from __future__ import annotations

from dataclasses import dataclass, replace

REGULAR_CEILING_S = 1.0
HARD_CEILING_S = 3.0


@dataclass(frozen=True)
class Budget:
    search_nodes: int
    beam: int
    worlds: int
    replay_lines: int
    wall_ceiling_s: float


def regular(hard: Budget) -> Budget:
    """The Regular that goes with a game's Hard: a quarter of the search, half the breadth, and one guess at the
    hidden cards, taken for the truth."""
    return replace(hard, search_nodes=max(4, hard.search_nodes // 4), beam=max(2, hard.beam // 2), worlds=1,
                   replay_lines=0, wall_ceiling_s=REGULAR_CEILING_S)


def tiers(hard: Budget) -> dict[str, Budget]:
    return {"regular": regular(hard), "hard": hard}


HARD = Budget(search_nodes=256, beam=16, worlds=8, replay_lines=6, wall_ceiling_s=HARD_CEILING_S)
REGULAR = regular(HARD)
