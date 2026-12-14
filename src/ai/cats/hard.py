"""The Hard Cats policy: Regular's choice, checked by Regular-on-both-seats rollouts in worlds the seat cannot tell
from the true game (PLAN §1.4, Cats row of §1.7).

Honest by construction. Hard reads the true game twice, both times through what the seat may see:

- `port.canonical(state, seat)`, Regular's one input, which is equal for every true state the seat cannot tell
  apart (`plans.py`);
- `fork_for_seat(game, seat, PORT, rng)`, the planner's world (PLAN §1.4), for its first world. Every other world
  is that world dealt again (`port.redealt`) with a generator drawn from the same `rng`. A deal depends only on the
  seat's view and the generator, so world k is exactly the world `fork_for_seat` deals from the true game with the
  k-th generator (`tests/ai/cats/test_hard.py` checks it).

It keeps nothing between decisions: no observation of the other seat, no memory. It draws every world from the bot's
`rng` alone.

At a Pounce or a Counter whose hand holds cards of two or more names:

1. The candidates: Regular's choice, then the other cards of the hand by Regular's own worth of them
   (`plans.play_values`), `HARD.candidates` in all.
2. The worlds: `HARD.steps // (candidates x steps left)` of them, at least `HARD.min_worlds` and at most
   `HARD.max_worlds`, where a round left counts 3 steps (a Pounce, a Counter, a claim). A rollout costs about the
   same per step, so each search costs about the same: few worlds in round 1, many in round 9.
3. Each candidate is played in each world and rolled out to the game's end with Regular on both seats (`rollout`).
   A rollout scores 1 for a win, 0.5 for a draw and 0 for a loss, plus the final score margin / 1000.
4. The candidate with the highest mean over the worlds is played when it beats Regular's choice; a tie goes to
   Regular's choice.

A claim is Regular's claim, and a play with one card is that card.

Rollouts read the world itself, not a canonical view of it: Regular chooses the same on a world as on the seat's
canonical view of it (it counts the other seat's hidden cards by name, and a claim reads only the claimer's own
cards), and a claim's state after it is the one Regular priced, so a rollout reuses it (`plans.claim_values`).
"""
from __future__ import annotations

import random
from dataclasses import dataclass

from src.ai.cats import plans
from src.ai.cats.port import PORT, SEATS, canonical, redealt
from src.ai.core.fork import fork_for_seat
from src.engine import cats_core as C


@dataclass(frozen=True)
class Budget:
    """How much Hard looks at one decision: rollout steps, worlds and candidates. No clock reads it."""

    steps: int
    min_worlds: int
    max_worlds: int
    candidates: int


# Set on tuning seeds 101 to 104 (CATS-7's report, "Hard as built"). With 3 candidates, round 1 gets 7 worlds and
# rounds 7 to 9 get 20; a Regular rollout costs about 65 us a step on the reference Mac at load 11, so a search
# costs at most about 40 ms. Against Regular over 150 tuning pairs, one-ply searches with a fixed world count scored
# 0.555 (8 worlds), 0.565 (10) and 0.588 (16), at p95 44, 53 and 87 ms a decision.
HARD = Budget(steps=600, min_worlds=4, max_worlds=20, candidates=3)

STEPS_PER_ROUND = 3


def worlds_for(state: C.CatsState, candidates: int, budget: Budget = HARD) -> int:
    """The worlds one search rolls out, from the rounds left and the candidates."""
    steps = STEPS_PER_ROUND * (C.ROUNDS - state.round + 1)
    return max(budget.min_worlds, min(budget.max_worlds, budget.steps // (candidates * steps)))


def rollout(state: C.CatsState, me: int) -> float:
    """Regular on both seats to the game's end: 1 for `me`'s win, 0.5 a draw, 0 a loss, plus the margin / 1000."""
    while (turn := C.to_move(state)) is not None:
        seat, phase = turn
        if phase == C.CLAIM:
            afters: dict = {}
            values = plans.claim_values(state, seat, afters)
            state = afters[max(values, key=values.__getitem__)]
            continue
        hand = state.seats[seat].hand
        card = hand[0] if len(hand) == 1 else plans.choose(state, seat)[1]
        state = C.apply(state, C.Action(C.PLAY, seat, card=card)).state
    result = C.outcome(state)
    won = 0.5 if result.winner is None else float(result.winner == me)
    return won + (result.totals[me] - result.totals[1 - me]) / 1000


class Hard:
    """The Hard policy for one seat: `choose(game)` returns ("play", card id) or ("claim", pile)."""

    def __init__(self, me: int, rng: random.Random, budget: Budget = HARD):
        self.me = me
        self.rng = rng
        self.budget = budget

    def choose(self, game) -> tuple[str, str]:
        me = self.me
        view = canonical(game.state, me)
        if view.phase != C.CLAIM and len(view.seats[me].hand) == 1:
            return C.PLAY, view.seats[me].hand[0]
        kind, regular = plans.choose(view, me)
        if view.phase == C.CLAIM:
            return kind, regular
        options = self.candidates(view, regular)
        if len(options) == 1:
            return kind, regular
        return kind, self.search(game, options)

    def candidates(self, view: C.CatsState, regular: str) -> list[str]:
        """Regular's choice, then the hand's other names by Regular's worth of them (the first card of each name)."""
        values = plans.play_values(view, self.me)
        name = view.spec(regular).name
        others = sorted((c for c in values if view.spec(c).name != name), key=lambda c: -values[c])
        return [regular] + others[:self.budget.candidates - 1]

    def worlds(self, game, n: int) -> list[C.CatsState]:
        """`n` worlds: one from `fork_for_seat`, the others that world dealt again, each generator from `rng`."""
        me = self.me
        first = fork_for_seat(game, SEATS[me], PORT, random.Random(self.rng.getrandbits(32))).state
        return [first] + [redealt(first, me, random.Random(self.rng.getrandbits(32))) for _ in range(n - 1)]

    def search(self, game, options: list[str]) -> str:
        """The option with the best mean rollout over the worlds; Regular's choice (`options[0]`) unless beaten."""
        me = self.me
        worlds = self.worlds(game, worlds_for(game.state, len(options), self.budget))
        scores = [sum(rollout(C.apply(w, C.Action(C.PLAY, me, card=o)).state, me) for w in worlds) for o in options]
        best = max(range(len(options)), key=lambda i: (scores[i], i == 0))
        return options[best]
