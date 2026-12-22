"""The Cats bot: `Bot(seat, difficulty, rng)` with `decide(game, decision, port) -> Action` (PLAN §1.2).

Regular plays `plans.py`'s policy on the canonical world (`port.canonical`), so
it reads only what its seat may see, and returns the action `port.legal` lists
for its choice. It draws nothing from `rng`.

Hard is `hard.py`'s policy: Regular's choice, checked by rollouts in worlds
dealt by `fork_for_seat` and weighed by the other seat's plays. It keeps what
its seat has seen of one game, so a Hard bot plays one game; it draws its
worlds from `rng` alone.

`ceiling` is the server's wall ceiling on one decision, in seconds
(`hard.SERVER_CEILING_S`); with None, the default, no clock decides anything,
so a measured run replays. Regular ignores it.
"""
from __future__ import annotations

import random
import time

from src.ai.cats import plans
from src.ai.cats.hard import Hard
from src.ai.cats.port import SEAT_INDEX, CatsGame, canonical, claim_action, play_action
from src.ai.core.port import Action, Decision, GamePort
from src.engine import cats_core as C

DIFFICULTIES = ("regular", "hard")


class Bot:
    def __init__(self, seat: str, difficulty: str, rng: random.Random, ceiling: float | None = None):
        if difficulty not in DIFFICULTIES:
            raise ValueError(f"Cats has no {difficulty!r} bot; it has {DIFFICULTIES}")
        self.seat = seat
        self.difficulty = difficulty
        self.rng = rng
        self.ceiling = ceiling
        self.hard = Hard(SEAT_INDEX[seat], rng) if difficulty == "hard" else None

    def decide(self, game: CatsGame, decision: Decision, port: GamePort) -> Action:
        state, me = game.state, SEAT_INDEX[self.seat]
        if self.hard is not None:
            deadline = None if self.ceiling is None else time.perf_counter() + self.ceiling
            kind, choice = self.hard.choose(game, deadline)
        elif state.phase != C.CLAIM and len(state.seats[me].hand) == 1:  # one legal action: no choice to make
            return play_action(state, state.seats[me].hand[0])
        else:
            kind, choice = plans.choose(canonical(state, me), me)
        return play_action(state, choice) if kind == C.PLAY else claim_action(state, me, choice)
