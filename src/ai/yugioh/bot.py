"""The bot: it plays each move out, a few turns on, in worlds that fit what it can see, and takes the one that does best.

``think`` weighs the moves of one decision. Every move is tried in the same worlds with the same luck, and the worse
half drops out each round, so the time goes to the moves that are close. In each world the other side's hidden cards are
dealt from its public deck; a face-down card is weighed by what it has let pass (``sense.guess``).
"""
from __future__ import annotations

import gc
import random
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.yugioh import sense
from src.ai.yugioh.port import SEATS, move_id
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import Duel, Move


@dataclass(frozen=True)
class Mind:
    """How a bot thinks: positions played out for one decision, how many turns ahead, how many worlds it imagines."""

    tries: int
    ahead: int = 3
    worlds: int = 0  # 0: a new one for every try


def think(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> Move:
    listed = worth_trying(d, seat, Y.moves(d))
    if len(listed) == 1:
        return listed[0]
    alive = list(range(len(listed)))
    total, count = [0.0] * len(listed), [0] * len(listed)
    rounds = max(1, (len(listed) - 1).bit_length())
    seeds = [rng.getrandbits(60) for _ in range(mind.worlds)] if mind.worlds else None
    tried = 0
    for left in range(rounds, 0, -1):
        each = max(1, mind.tries // (rounds * len(alive)))
        for _ in range(each):
            seed = seeds[tried % len(seeds)] if seeds else rng.getrandbits(60)
            luck = rng.getrandbits(60)
            tried += 1
            world = d.copy()
            world.plain = True
            deal = random.Random(seed)
            Y.redeal(world, seat, deal, sense.guess)
            for i in alive:
                total[i] += play_on(world, seat, listed[i], luck, mind.ahead)
                count[i] += 1
            if out_of_time is not None and out_of_time():
                return listed[max(alive, key=lambda i: total[i] / count[i])]
        alive.sort(key=lambda i: -total[i] / count[i])
        if left > 1:
            alive = alive[:max(1, (len(alive) + 1) // 2)]
    return listed[alive[0]]


def worth_trying(d: Duel, seat: int, listed: list[Move]) -> list[Move]:
    """Of the names a face-down card may be called, the two likeliest; every other move."""
    names = [m for m in listed if m[0] == "name"]
    if not names or "sign" in d.rules:
        return listed
    likely = []
    for cid in dict.fromkeys(m[1] for m in names):
        p = sense.odds(d, seat, d.spell(cid))
        likely += sorted((m for m in names if m[1] == cid), key=lambda m: -p[m[2][0]])[:2]
    return [m for m in listed if m[0] != "name"] + likely


def play_on(world: Duel, seat: int, move: Move, luck: int, ahead: int) -> float:
    n = world.copy()
    n.seed ^= luck
    Y.take(n, move)
    sense.play_out(n, random.Random(luck), n.turn + ahead)
    return sense.worth(n, seat)


HARD = Mind(tries=600, ahead=4)
REGULAR = Mind(tries=60, ahead=2, worlds=2)
CEILING = {HARD: 3.0, REGULAR: 1.0}  # seconds, when a person waits


class Bot:
    """A seat's player for ``bench.play_port`` and the table. ``clock`` is set when a person waits for it."""

    def __init__(self, seat: str, mind: Mind, rng: random.Random):
        self.seat, self.mind, self.rng = SEATS.index(seat), mind, rng
        self.clock: Optional[Callable[[], float]] = None

    def decide(self, game: Any, decision: Decision, port: GamePort) -> Action:
        listed = [a for a in port.legal(game, decision) if a.disabled_reason is None]
        if len(listed) == 1:
            return listed[0]
        late = None
        if self.clock is not None:
            end, clock = self.clock() + CEILING.get(self.mind, 3.0), self.clock
            late = lambda: clock() >= end  # noqa: E731
        was_on = gc.isenabled()
        gc.disable()
        try:
            chosen = move_id(think(game.duel, self.seat, self.rng, self.mind, late))
        finally:
            if was_on:
                gc.enable()
        return next(a for a in listed if a.id == chosen)
