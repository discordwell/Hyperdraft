"""The Cats opponents. Both read only what their seat may see: every look ahead starts from a world dealt again.

**Regular** thinks one trick ahead: it plays the cat that leaves its house best off after this trick, with the other
side answering as well as Regular itself would, over a few deals of what it cannot see.

**Hard** plays the match out. Each look deals the hidden cats again, walks down what it has learned so far (choosing
by the upper confidence bound), plays the round it is in to its end at random and asks a learned ``judge`` how the match
stands then; the first move it came back to most is its move.
Each side has its own tree, keyed by what that side sees happen, so neither the bot nor the opponent it imagines
plays by a cat still under the blanket (information set tree search, many observers). A visiting AI is told what the
same search finds in many more looks.
"""
from __future__ import annotations

import random
import time
from dataclasses import dataclass
from math import exp, log, sqrt
from typing import Any, Optional

from src.ai.cat_house.judge import Judge
from src.ai.cat_house.port import SEATS, action, covered
from src.ai.core.port import Action, Decision, GamePort
from src.engine import cat_house as E

LOOKS = 10000  # the most one decision is looked at: what a visiting AI is advised by
CEILING_S = 2.0  # and the wall clock's say, when the table gives the bot one
MIN_LOOKS = 300
FEW = 0.05  # a cat looked at less than so often, beside the one looked at most, is not known well enough to be taken
CURIOSITY = 0.6
COUCH_LEAN = 0.45  # Regular: what 1 better is worth, in points, for each round still to play
NUMBER_COST = 0.15  # Regular: what it minds spending, a point of a cat's number
REGULAR_DEALS = 5


@dataclass(frozen=True)
class Level:
    """How well a computer at the table plays. It never takes a cat that it holds to be more than ``near`` worse than its best one, so that
    what it does can be respected; the nearer to the best, the sooner it is taken."""

    looks: int  # at one decision; 0: it thinks one trick ahead
    near: float  # Hard: in the chance to win; Regular: in points


#: Set by whoever is new to the game, who should win two of three against Regular and one of three against Hard. At their best (``near`` 0, 10,000 looks)
#: it was 52 ±6 and 20 ±5 of 100, like this 59 ±6 and 26 ±6 (models without memory, 240 matches each, 29 December 2026).
LEVELS = {"hard": Level(looks=2500, near=0.04), "regular": Level(looks=0, near=6.0)}


def taken(worths: dict[int, float], near: float, rng: random.Random) -> int:
    """One of the moves, by lot: the best has a whole share, one that is ``near`` worse has none."""
    best = max(worths, key=lambda m: worths[m])
    if near <= 0:
        return best
    close = {m: 1.0 - (worths[best] - w) / near for m, w in worths.items() if worths[best] - w < near}
    return rng.choices(list(close), weights=list(close.values()))[0]


def worlds(h: E.House, me: int, rng: random.Random):
    """Endless deals of what ``me`` cannot see. Only the order of cats that can still be drawn is dealt."""
    base = h.copy()
    while True:
        w = base.copy()
        E.redeal(w, me, rng)
        yield w


# ── Hard ────────────────────────────────────────────────────────────────────


def _worth(h: E.House) -> float:
    """The finished match for side 0: 1 won, 0 lost, with a little for the margin so a lost match is still played."""
    d = E.score(h, 0) - E.score(h, 1)
    return 0.85 * (1.0 if d > 0 else 0.0 if d < 0 else 0.5) + 0.15 / (1.0 + exp(-d / 6.0))


def search(h: E.House, me: int, looks: int, rng: random.Random, deadline: Optional[float] = None, judge: Optional[Judge] = None) -> dict[int, list]:
    """What ``looks`` looks say of each move: ``{move: [times taken, worth, times offered, moves below, won, its squares]}``. A ``judge`` says how a
    match stands at the start of the next round, in place of an ending at random: worth more the more looks there are."""
    roots: list[list] = [[0, 0.0, 0, {}], [0, 0.0, 0, {}]]  # a node: taken, worth to its side, offered, moves below
    to_move, legal, play, rand = E.to_move, E.legal, E.play, rng.random
    deals = worlds(h, me, rng)
    for look in range(looks):
        if deadline is not None and look >= MIN_LOOKS and not look & 15 and time.monotonic() > deadline:
            break
        w = next(deals)
        at: list[Any] = [roots[0], roots[1]]
        walked: tuple[list, list] = ([], [])
        while w.phase is not E.OVER and (at[0] is not None or at[1] is not None):
            side = to_move(w)
            moves = legal(w)
            node, new = at[side], False
            if node is None:
                move = moves[int(rand() * len(moves))]
            else:
                below = node[3]
                fresh = [m for m in moves if m not in below]
                if fresh:
                    move = fresh[int(rand() * len(fresh))]
                    child = below[move] = [0, 0.0, 1, {}, 0.0, 0.0] if node is roots[me] else [0, 0.0, 1, {}]
                    for m in moves:
                        if m in below and m != move:
                            below[m][2] += 1
                    new = True
                else:
                    best = -1.0
                    for m in moves:
                        c = below[m]
                        c[2] += 1
                        n = c[0]
                        u = c[1] / n + CURIOSITY * sqrt(log(c[2]) / n)
                        if u > best:
                            best, move, child = u, m, c
                walked[side].append(child)
            other = 1 - side
            seen_as: Any = ("o", move)
            uncovers = None
            if w.phase is E.LEAD:
                cat = move >> 2
                if E.unseen(w, cat) and not w.seen[other] >> cat & 1:
                    seen_as = ("u", 3 if w.cats[cat].power.hides_place else move & 3)
            elif w.phase is E.ANSWER and covered(w, side):
                uncovers = ("l", 4 * w.trick.lead + w.trick.place)
            play(w, move)
            if node is not None:
                at[side] = None if new else child
            if at[other] is not None:
                at[other] = _step(at[other], seen_as, walked[other])
            if uncovers is not None and at[side] is not None:
                at[side] = _step(at[side], uncovers, walked[side])
        day = w.round
        while w.phase is not E.OVER and (judge is None or w.phase is not E.LEAD or w.round == day):
            moves = legal(w)
            play(w, moves[int(rand() * len(moves))])
        if w.phase is E.OVER:
            v = _worth(w)
            d = E.score(w, me) - E.score(w, 1 - me)
            won = 1.0 if d > 0 else 0.0 if d < 0 else 0.5
        else:
            v = judge.chance(w, 0)
            won = 1.0 - v if me else v
        first = walked[me][0]
        first[4] += won
        first[5] += won * won
        for side, worth in ((0, v), (1, 1.0 - v)):
            for c in walked[side]:
                c[0] += 1
                c[1] += worth
    return roots[me][3]


def _step(node: list, key: Any, walked: list) -> list:
    child = node[3].get(key)
    if child is None:
        child = node[3][key] = [0, 0.0, 0, {}]
    walked.append(child)
    return child


# ── Regular ─────────────────────────────────────────────────────────────────


def _lean(h: E.House, side: int) -> float:
    left = max(0, E.ROUNDS - h.round + (h.phase == E.LEAD))
    return (E.score(h, side) - E.score(h, 1 - side)
            + COUCH_LEAN * left * (E.better(h, side) - E.better(h, 1 - side)))


def _cost(h: E.House, move: int) -> float:
    return NUMBER_COST * h.cats[move >> 2].number if h.phase in (E.LEAD, E.ANSWER) else 0.0


def _to_the_end_of_the_trick(h: E.House, side: int, move: int) -> float:
    """What ``side`` makes of ``move`` once the trick is done, everyone answering for the best at each step."""
    w = h.copy()
    E.play(w, move)
    round_ = h.round
    while w.phase not in (E.LEAD, E.OVER) and w.round == round_:
        s = E.to_move(w)
        E.play(w, max(E.legal(w), key=lambda m: _to_the_end_of_the_trick(w, s, m) - _cost(w, m)))
    return _lean(w, side)


def one_trick_ahead(h: E.House, me: int, rng: random.Random, deals: int = REGULAR_DEALS, near: float = 0.0) -> int:
    moves = E.legal(h)
    if len(moves) == 1:
        return moves[0]
    totals = dict.fromkeys(moves, 0.0)
    source = worlds(h, me, rng)
    for _ in range(deals):
        w = next(source)
        for m in moves:
            totals[m] += _to_the_end_of_the_trick(w, me, m)
    return taken({m: totals[m] / deals - _cost(h, m) for m in moves}, near, rng)


def play_on(h: E.House, rng: random.Random) -> None:
    """Both sides play ``h`` to its end in place, each for the best house after this trick. They see everything; a
    little chance in what they like keeps two runs from being one."""
    while h.phase is not E.OVER:
        side, moves = E.to_move(h), E.legal(h)
        E.play(h, moves[0] if len(moves) == 1 else max(
            moves, key=lambda m: _to_the_end_of_the_trick(h, side, m) - _cost(h, m) + rng.random()))


class Bot:
    """``decide`` for one seat. ``clock``, when the table sets it, holds Hard to ``CEILING_S`` a move."""

    def __init__(self, seat: str, level: str | Level, rng: random.Random, looks: Optional[int] = None):
        self.level = LEVELS[level] if isinstance(level, str) else level
        self.seat, self.rng, self.looks, self.clock = seat, rng, self.level.looks if looks is None else looks, None

    def decide(self, game: E.House, decision: Decision, port: GamePort) -> Action:
        me = SEATS.index(self.seat)
        moves = E.legal(game)
        if len(moves) == 1:
            return action(game, moves[0])
        # Where a cat goes that has won, and in the last round, it does as well as it can: a match given away there looks foolish.
        near = self.level.near if game.phase in (E.LEAD, E.ANSWER) and game.round < E.ROUNDS else 0.0
        if not self.level.looks:
            return action(game, one_trick_ahead(game, me, self.rng, near=near))
        deadline = time.monotonic() + CEILING_S if self.clock is not None else None
        found = search(game, me, self.looks, self.rng, deadline, Judge(game))
        most = max(moves, key=lambda m: found[m][0] if m in found else -1)
        if near <= 0:
            return action(game, most)
        looked = {m: c[1] / c[0] for m, c in found.items() if m == most or c[0] >= FEW * found[most][0] and c[1] / c[0] <= found[most][1] / found[most][0]}
        return action(game, taken(looked, near, self.rng))
