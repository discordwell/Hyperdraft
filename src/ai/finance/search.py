"""The bot's search over ``finance_core``: a plan for a whole turn, then what the other seat would answer.

``plan(floor, seat, ...)`` looks through the turn's lines with a beam. A line is a list of moves; an attack is one
step (who goes, and the blocks ``best_blocks`` expects). A line's worth is the position after its turn has ended; at
the higher levels the best few are looked at again after the other seat's own best turn.
"""
from __future__ import annotations

import itertools
import math
import random
from dataclasses import dataclass
from typing import Callable, Optional

from src.ai.finance.worth import WEIGHTS, Weights, capital_worth, exposure, piece_worth, worth
from src.engine import finance_core as C
from src.engine.finance_core import HIDDEN, Floor, Move, Piece


@dataclass(frozen=True)
class Level:
    width: int          # lines kept at each step of the turn
    nodes: int          # positions looked at in one plan
    answers: int        # lines looked at again after the other seat's turn (0: none)
    answer_nodes: int   # positions looked at in that turn
    worlds: int         # deals of the hidden cards the answers are read in
    ahead: int = 1      # turns played on after one's own: the other seat's answer, one's own next, ...
    finals: int = 0     # the best lines that are then played on to the end of the match (0: none) ...
    matches: int = 0    # ... and how often each of the last two is


STEP = 0.04             # of two lines that end alike, the shorter: nobody carries a Debt from one Trader to another for fun


# ---------------------------------------------------------------- blocks

def _blow(f: Floor, p: Piece) -> int:
    n = f.attack(p)
    return n + 2 if p.card.name == "Hedgehog" else n


def best_blocks(f: Floor, w: Weights = WEIGHTS) -> dict[str, str]:
    """attacker -> blocker, as a sensible defender would: good trades first, then what must be stopped to live."""
    foe = 1 - f.active
    attackers = [p for p in map(f.find, f.sent) if p is not None]
    free = [b for b in f.seats[foe].floor if not b.spent]
    capital = f.seats[foe].capital
    if not free:
        return {}
    numbers = [(a, f.attack(a), _blow(f, a), f.health(a), piece_worth(f, a, w)) for a in attackers]
    theirs = [(b, _blow(f, b), f.health(b), piece_worth(f, b, w)) for b in free]
    coming = sum(n[1] for n in numbers)
    pairs = []
    for i, (a, n, blow, health, value) in enumerate(numbers):
        for j, (b, back, bears, own) in enumerate(theirs):
            if not f.can_block(b, a):
                continue
            stopped = n if not f.has(a, C.TRAMPLES) else min(n, max(bears, 0))
            gain = 0.0
            if back >= health:
                gain += (value + 0.3 * a.debt) * (0.5 if a.has(C.INSURED) else 1.0)
            if blow >= bears:
                gain -= (own + 0.3 * b.debt) * (0.5 if b.has(C.INSURED) else 1.0)
            pairs.append((gain, stopped, i, j))
    blocks: dict[int, int] = {}

    def left() -> int:
        return capital - coming + sum(stop[i, j] for i, j in blocks.items())

    stop = {(i, j): s for _, s, i, j in pairs}
    while True:
        now = left()
        best, pick = 0.05, None
        for gain, stopped, i, j in pairs:
            if i in blocks or j in blocks.values() or not stopped and gain <= 0:
                continue
            g = gain + capital_worth(now + stopped, w) - capital_worth(now, w)
            if g > best:
                best, pick = g, (i, j)
        if pick is None:
            break
        blocks[pick[0]] = pick[1]
    return {numbers[i][0].id: theirs[j][0].id for i, j in blocks.items()}


def answer_block(f: Floor, w: Weights = WEIGHTS) -> None:
    """Play the defender's blocks on ``f``."""
    if f.phase == "block":
        f.blocks = best_blocks(f, w)
        C._resolve(f)


# ---------------------------------------------------------------- a turn

def attack_sets(f: Floor, seat: int) -> list[tuple[str, ...]]:
    ready = [p for p in f.seats[seat].floor if f.can_attack(p) and f.attack(p) > 0]
    if not ready:
        return []
    if len(ready) <= 4:
        return [tuple(p.id for p in c) for n in range(1, len(ready) + 1) for c in itertools.combinations(ready, n)]
    ready.sort(key=lambda p: (-f.attack(p) - (3 if f.has(p, C.SLIPS) else 0), p.id))
    sets = {(p.id,) for p in ready}
    for n in range(2, len(ready) + 1):
        sets.add(tuple(p.id for p in ready[:n]))
        sets.add(tuple(p.id for p in sorted(ready, key=lambda p: (piece_worth(f, p), p.id))[:n]))
    slips = tuple(p.id for p in ready if f.has(p, C.SLIPS))
    if slips:
        sets.add(slips)
    for k in range(len(ready)):
        sets.add(tuple(p.id for i, p in enumerate(ready) if i != k))
    return sorted(sets, key=lambda s: (len(s), s))


def steps(f: Floor, seat: int, no_debt: bool = False, repaid: frozenset = frozenset()) -> list[tuple[Move, ...]]:
    """What a player would think of doing next, each as the moves it takes (an attack is several). Borrowing where it
    has just repaid, or repaying where it has just borrowed, is no thought at all."""
    out: list[tuple[Move, ...]] = []
    s = f.seats[seat]
    prices = {f.cost(card, seat) for _, card in s.hand} | {p.card.use_cost for p in s.floor + s.fixtures if p.card.use}
    short = {c - s.cash for c in prices if c > s.cash}
    seen = set()
    for move, _ in C.legal(f):
        kind = move[0]
        if kind in ("send", "back", "fight", "end"):
            continue
        if kind == "borrow":
            if no_debt:
                continue
            n, room = move[2], f.room(f.find(move[1]))
            if move[1] in repaid or (n != room and n not in short):
                continue
        elif kind == "repay":
            p = f.find(move[1])
            most = min(p.debt - p.fresh, s.cash)
            if p.fresh or move[2] != most and most - move[2] not in (1, 2):
                continue
        elif kind == "play":
            card = next(c for i, c in s.hand if i == move[1])
            if (card.name, move[2]) in seen:
                continue
            seen.add((card.name, move[2]))
        out.append((move,))
    if not f.fought:
        for chosen in attack_sets(f, seat):
            out.append(tuple(("send", c) for c in chosen) + (("fight",),))
    return out


def take(f: Floor, moves: tuple[Move, ...], w: Weights = WEIGHTS) -> bool:
    """Make a step on ``f``, the other seat blocking as it should; False when it is refused."""
    for move in moves:
        if C.apply(f, move) is not None:
            return False
    if f.phase == "block":
        answer_block(f, w)
    while f.ask is not None:
        f_ask = f.ask
        best = max(range(len(f_ask.options)), key=lambda i: f_ask.options[i][1].cost)
        C.apply(f, ("pick", best))
    return True


@dataclass
class Line:
    moves: tuple[tuple[Move, ...], ...]
    floor: Floor        # before the turn's end
    value: float
    safe: bool = False  # looked at because it leaves the least open to the other side's next attack


def plan(f: Floor, seat: int, level: Level, w: Weights = WEIGHTS, rng: Optional[random.Random] = None,
         no_debt: bool = False, clock: Optional[Callable[[], bool]] = None) -> list[Line]:
    """The best lines for the rest of ``seat``'s turn from ``f``, best first (each the moves to make, "end" left out)."""
    start = f.copy()
    lines: list[Line] = []
    seen = {start.key()}
    beam = [Line((), start, 0.0)]
    left = level.nodes
    ended = _ended(start, seat, w)
    lines.append(Line((), start, ended))
    while beam and left > 0:
        grown: list[Line] = []
        for line in beam:
            repaid = frozenset(step[0][1] for step in line.moves if step[0][0] == "repay")
            for step in steps(line.floor, seat, no_debt, repaid):
                if left <= 0:
                    break
                child = line.floor.copy()
                left -= 1
                if not take(child, step, w):
                    continue
                key = child.key()
                if key in seen:
                    continue
                seen.add(key)
                moves = line.moves + (step,)
                if child.winner is not None:
                    if child.winner == seat:
                        return [Line(moves, child, worth(child, seat, w))]
                    continue
                value = worth(child, seat, w)
                grown.append(Line(moves, child, value + 0.12 * min(child.seats[seat].cash, 6)))
                lines.append(Line(moves, child, value))
            if clock is not None and clock():
                left = 0
        grown.sort(key=lambda x: -x.value)
        beam = grown[:level.width]
    lines.sort(key=lambda x: -x.value)
    top = lines[:max(8, level.answers * 2)]
    if level.answers and exposure(top[0].floor, seat) > 0.6:
        for line in sorted(lines, key=lambda x: (exposure(x.floor, seat), -x.value))[:level.answers]:
            line.safe = True
            if not any(line is x for x in top):
                top.append(line)
    for line in top:                                   # the turn's end itself: what the cards do then, and the Rate
        line.value = _ended(line.floor, seat, w) - STEP * len(line.moves)
    top.sort(key=lambda x: -x.value)
    return top


def _ended(f: Floor, seat: int, w: Weights) -> float:
    g = f.copy()
    C.apply(g, ("end",))
    v = worth(g, seat, w)
    return v if g.winner is not None else v - w.danger * min(1.0, max(0.0, 2 * exposure(g, seat) - 1))


def answered(f: Floor, seat: int, level: Level, w: Weights = WEIGHTS) -> float:
    """What ``f`` is worth to ``seat`` once it has ended its turn and the next ``level.ahead`` turns are played."""
    g = f.copy()
    C.apply(g, ("end",))
    quick = Level(width=3, nodes=level.answer_nodes, answers=0, answer_nodes=0, worlds=1)
    for _ in range(level.ahead):
        if g.winner is not None:
            break
        g = plan(g, g.active, quick, w)[0].floor.copy()
        if g.winner is None:
            C.apply(g, ("end",))
    return worth(g, seat, w)


PASSING = Level(width=1, nodes=90, answers=0, answer_nodes=0, worlds=1)      # enough for each step of a whole turn


def play_out(f: Floor, seat: int, turns: int = 24, w: Weights = WEIGHTS) -> float:
    """Play on from ``f``, both sides taking the first good line they see: 1.0 when ``seat`` wins, 0.0 when it loses,
    and a guess at its chance when nobody has after ``turns`` turns. Some fifty milliseconds a match."""
    last = f.turn + turns
    while f.winner is None and f.turn < last:
        if f.ask is not None:
            C.apply(f, ("pick", max(range(len(f.ask.options)), key=lambda i: f.ask.options[i][1].cost)))
        elif f.phase == "deal":
            C.apply(f, ("keep",))
        elif f.phase == "block":
            answer_block(f, w)
        else:
            for cid in list(f.sent):
                C.apply(f, ("back", cid))
            f = plan(f, f.active, PASSING, w)[0].floor
            if f.winner is None:
                C.apply(f, ("end",))
    if f.winner is not None:
        return float(f.winner == seat)
    return 1 / (1 + math.exp(-worth(f, seat, w) / 12))


def redeal(f: Floor, seat: int, rng: random.Random) -> None:
    """Deal again, in place, what ``seat`` cannot see: its library's order, the other seat's hand, library and
    face-down orders, and the days of the tape that are not shown yet. An id stays where it lies and gets another card,
    so what the seat does see (that a card lies there) does not change."""
    me, foe = f.seats[seat], f.seats[1 - seat]
    own = sorted((card for _, card in me.library), key=lambda c: c.name)
    rng.shuffle(own)
    me.library = [(cid, card) for (cid, _), card in zip(me.library, own)]
    pool = sorted([c for _, c in foe.hand + foe.library] + [h.card for h in foe.hidden], key=lambda c: c.name)
    rng.shuffle(pool)
    down: list[Piece] = []
    for h in foe.hidden:
        taken = {d.card.name for d in down}
        at = next(i for i, card in enumerate(pool) if card.kind == HIDDEN and card.name not in taken)
        down.append(Piece(h.id, pool.pop(at), h.seat, h.owner))
    foe.hidden = down
    n = len(foe.hand)
    foe.hand = [(cid, card) for (cid, _), card in zip(foe.hand, pool)]
    foe.library = [(cid, card) for (cid, _), card in zip(foe.library, pool[n:])]
    shown = f.day + C.TAPE_SHOWN
    f.tape = f.tape[:shown] + C.roll_tape(rng, len(f.tape))[shown:]
