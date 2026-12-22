"""The bot: it plays each move out, a few turns on, in worlds that fit what it can see, and takes the one that does best.

``think`` weighs the moves of one decision. Every move is tried in the same worlds with the same luck, and the worse
half drops out each round, so the time goes to the moves that are close. In each world the other side's hidden cards are
dealt from its public deck; a face-down card is weighed by what it has let pass (``sense.guess``).
"""
from __future__ import annotations

import gc
import pickle
import random
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.yugioh import sense
from src.ai.yugioh.port import SEATS, move_id
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import Duel, Move


CARD = 0.1  # what one card more is worth of a match
DUD = "Mountain"  # what an unwary bot takes a face-down card for: it answers nothing


@dataclass(frozen=True)
class Mind:
    """How a bot thinks: positions played out for one decision, how many turns ahead, how many worlds it imagines."""

    tries: int
    ahead: int = 2
    worlds: int = 0  # 0: a new one for every try
    first: float = 12.0  # how many tries the first look at a move counts for
    unwary: bool = False  # takes their face-down cards for nothing, and turns its own up at the first chance that does any good


def think(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> Move:
    return weigh(d, seat, rng, mind, out_of_time)[0]


def weigh(d: Duel, seat: int, rng: random.Random, mind: Mind, out_of_time: Optional[Callable[[], bool]] = None) -> list[Move]:
    """The moves of this decision, best first."""
    listed = worth_trying(d, seat, Y.moves(d))
    if len(listed) == 1:
        return listed
    if mind.unwary and d.ask.kind == "respond":
        good = [0.0 if m == Y.PASS else v for m, v in zip(listed, sense.look(d, listed))]
        return [listed[i] for i in sorted(range(len(listed)), key=lambda i: -good[i])]
    alive = list(range(len(listed)))
    total, count = [0.0] * len(listed), [0] * len(listed)
    rounds = max(1, (len(listed) - 1).bit_length())
    seeds = [rng.getrandbits(60) for _ in range(mind.worlds)] if mind.worlds else None
    looks = [CARD * min(max(v, -1.5), 1.5) for v in sense.look(d, listed)]
    tried, order = 0, []

    def ranked(row: list[int]) -> list[int]:
        usual = sum(total[i] for i in row) / sum(count[i] for i in row)
        return sorted(row, key=lambda i: -(total[i] + mind.first * (usual + looks[i])) / (count[i] + mind.first))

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
            if mind.unwary:
                for b in world.back[1 - seat]:
                    if b is not None and not b.up and b.id not in world.known:
                        world.name[b.id], b.card = DUD, Y.CARDS[DUD]
            for i in alive:
                total[i] += play_on(world, seat, listed[i], luck, mind.ahead)
                count[i] += 1
            if out_of_time is not None and out_of_time():
                return [listed[i] for i in ranked(alive) + order]
        alive = ranked(alive)
        if left > 1:
            half = max(1, (len(alive) + 1) // 2)
            alive, order = alive[:half], alive[half:] + order
    return [listed[i] for i in alive + order]


def worth_trying(d: Duel, seat: int, listed: list[Move]) -> list[Move]:
    """The moves without those that do nothing, and of the guesses at a face-down card the likeliest, if it is better
    than even; near the end of its life a bot guesses only at what it is sure of."""
    sure = 0.5 if d.lp[seat] > 2 * Y.GUESS_COST else 0.95
    guesses: dict[str, list[Move]] = {}
    out = []
    for m in listed:
        if m[0] == "guess":
            guesses.setdefault(m[1], []).append(m)
        elif not idle(d, m):
            out.append(m)
    for cid, moves in guesses.items():
        p = sense.odds(d, seat, d.spell(cid))
        best = max(moves, key=lambda m: p[m[2][0]])
        if p[best[2][0]] >= sure:
            out.append(best)
    return out


def idle(d: Duel, move: Move) -> bool:
    """A move with a monster of 0 ATK that comes to nothing: it attacks nobody, or stands up only to be hit."""
    verb, cid, picks = move
    if verb not in ("attack", "turn") or picks:
        return False
    m = d.mon(cid)
    return Y.attack_of(d, m) == 0 and (verb == "attack" and "hit" not in m.card.on or m.pos == Y.DEF)


def play_on(world: Duel, seat: int, move: Move, luck: int, ahead: int) -> float:
    """What comes of a move, ``ahead`` turns from now: from now, so that ending the turn is looked at no longer than
    playing on is."""
    n = world.copy()
    n.seed ^= luck
    Y.take(n, move)
    sense.play_out(n, random.Random(luck), world.turn + ahead)
    return sense.worth(n, seat)


HARD = Mind(tries=1200, ahead=2)
REGULAR = Mind(tries=16, ahead=2, worlds=2, unwary=True)
SHORT = Mind(tries=60, ahead=2, worlds=2)  # for the later moves of a line that ``best_lines`` tells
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


def best_lines(world: Any, seat: int, rng: random.Random, port: GamePort, out_of_time: Callable[[], bool],
               count: int = 3) -> list[tuple[Action, ...]]:
    """The best few ways to go on from here for ``seat``, each until it turns something up or another side is to move.
    ``world`` is a deal of what the seat cannot see."""
    lines = []
    firsts = weigh(world.duel, seat, rng, HARD, out_of_time)[:count]
    for first in firsts:
        n, line, move = pickle.loads(pickle.dumps(world)), [], first
        while move is not None and len(line) < 20:
            action = next(a for a in port.legal(n, port.decision(n)) if a.id == move_id(move))
            line.append(action)
            port.apply(n, action)
            d = port.decision(n)
            going_on = d is not None and d.seat == SEATS[seat] and not action.chance and not out_of_time()
            move = think(n.duel, seat, rng, SHORT) if going_on else None
        lines.append(tuple(line))
    return lines
