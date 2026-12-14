"""The Cats bot: `Bot(seat, difficulty, rng)` with `decide(game, decision, port) -> Action` (PLAN §1.2).

Regular plays `plans.py`'s policy on the canonical world (`port.canonical`), so
it reads only what its seat may see, and returns the action `port.legal` lists
for its choice. It draws nothing from `rng`; the argument is the interface's,
for the Hard bot (CATS-7) that samples worlds.
"""
from __future__ import annotations

import random

from src.ai.cats import plans
from src.ai.cats.port import SEAT_INDEX, CatsGame, canonical, claim_action, play_action
from src.ai.core.port import Action, Decision, GamePort
from src.engine import cats_core as C

DIFFICULTIES = ("regular",)


class Bot:
    def __init__(self, seat: str, difficulty: str, rng: random.Random):
        if difficulty not in DIFFICULTIES:
            raise ValueError(f"Cats has no {difficulty!r} bot; it has {DIFFICULTIES}")
        self.seat = seat
        self.difficulty = difficulty
        self.rng = rng

    def decide(self, game: CatsGame, decision: Decision, port: GamePort) -> Action:
        state, me = game.state, SEAT_INDEX[self.seat]
        if state.phase != C.CLAIM and len(state.seats[me].hand) == 1:  # one legal action: no choice to make
            return play_action(state, state.seats[me].hand[0])
        kind, choice = plans.choose(canonical(state, me), me)
        return play_action(state, choice) if kind == C.PLAY else claim_action(state, me, choice)
