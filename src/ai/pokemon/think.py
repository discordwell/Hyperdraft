"""How the bot thinks: the moves a good player would consider, each played on over the next turns on many deals.

``run_on`` plays a dealt game on for both seats, each move the one ``Policy`` likes best. ``weigh`` takes the few first
moves the policy finds worth a look, plays each on in the same deals of what is hidden, drops the worse half again and
again, and says how often each wins; where a play-on stops before the end, ``Value`` says who stands better.
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, field
from typing import Callable, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT, SEATS, Move
from src.ai.pokemon.search import options
from src.ai.pokemon.value import Value
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Game


@dataclass
class Effort:
    wide: int  # first moves looked at
    deals: int  # deals each of the best ones is played on in
    ahead: int  # turns played on after this one
    sure: float = 0.98  # a move the policy is this sure of is made without a thought
    doubt: float = 0.004  # a move it finds less likely than this is not looked at


def run_on(g: Game, policy: Policy, until: int) -> Game:
    """``g`` itself played on until turn ``until`` begins, or to its end."""
    while not g.over and (g.turn < until or g.asked is not None):
        moves = PORT.moves(g)
        C.make(g, moves[0] if len(moves) == 1 else policy.best(g, C.mover(g), moves))
    return g


def chance(g: Game, me: int, value: Value) -> float:
    """How likely ``me`` wins from here."""
    if g.over:
        return 0.5 if g.winner is None else float(g.winner == me)
    return 1 / (1 + math.exp(-max(-20.0, min(20.0, value(g, me)))))


@dataclass
class Tried:
    move: Move
    prior: float
    won: list[float] = field(default_factory=list)

    @property
    def mean(self) -> float:
        return (sum(self.won) + 0.5 * self.prior) / (len(self.won) + 0.5) if self.won else 0.0


def likely(policy: Policy, g: Game, me: int, moves: list[Move]) -> list[Tried]:
    """The moves with how likely the policy makes them, best first."""
    scores = policy.scores(g, me, moves)
    top = max(scores)
    e = [math.exp(x - top) for x in scores]
    total = sum(e)
    return sorted((Tried(m, x / total) for m, x in zip(moves, e)), key=lambda t: -t.prior)


def weigh(game: Game, me: int, policy: Policy, value: Value, effort: Effort, rng: random.Random,
          late: Optional[Callable[[], bool]] = None) -> tuple[list[Tried], int]:
    """The moves of ``game`` (as ``me`` sees it), best first; and how many play-ons that took."""
    tried = likely(policy, game, me, options(game))
    if tried[0].prior >= effort.sure or len(tried) == 1:
        return tried, 0
    alive = [t for t in tried[:effort.wide] if t.prior >= effort.doubt]
    until = game.turn + 1 + effort.ahead
    if game.phase == "setup":  # who begins shows late, and so does what one begins with
        until += 40 if game.asked.kind == "first" else 4
    seat, plays, deals = SEATS[me], 0, 0
    rounds = max(1, (len(alive) - 1).bit_length())
    for round_ in range(rounds):
        n = max(1, effort.deals * (round_ + 1) // rounds - deals)
        for _ in range(n):
            world = fork_for_seat(game, seat, PORT, random.Random(rng.getrandbits(64)))
            deals += 1
            for t in alive:
                g = world.copied()
                C.make(g, t.move)
                t.won.append(chance(run_on(g, policy, until), me, value))
                plays += 1
            if late is not None and late():
                alive.sort(key=lambda t: -t.mean)
                return alive + [t for t in tried if t not in alive], plays
        alive.sort(key=lambda t: -t.mean)
        if round_ < rounds - 1:
            alive = alive[:(len(alive) + 1) // 2]
    return alive + sorted((t for t in tried if t not in alive), key=lambda t: (-len(t.won), -t.mean)), plays


def lesson(tried: list[Tried], heat: float = 0.05) -> dict[Move, float]:
    """What the policy should have said: each move as likely as it was, times how well it did."""
    worst = min(t.mean for t in tried if t.won)
    best = max(t.mean for t in tried)
    e = {t.move: (t.prior + 0.01) * math.exp(((t.mean if t.won else worst - heat) - best) / heat) for t in tried}
    total = sum(e.values())
    return {m: x / total for m, x in e.items()}
