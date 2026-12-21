"""How much a bot may think per plan (PLAN §1.4).

Node counts are the whole plan's, across every world: ``search_nodes`` forks in
the search world, then ``replay_lines`` lines replayed in each other world.
Measured runs spend node budgets only, so they are deterministic; the wall
ceiling applies only in the server, which plays the best line found by then.
"""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Budget:
    search_nodes: int
    beam: int
    worlds: int
    replay_lines: int
    wall_ceiling_s: float


REGULAR = Budget(search_nodes=96, beam=8, worlds=4, replay_lines=3, wall_ceiling_s=1.0)
HARD = Budget(search_nodes=256, beam=16, worlds=8, replay_lines=6, wall_ceiling_s=3.0)
