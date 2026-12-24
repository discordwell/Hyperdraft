"""The bot's search over ``finance_core``: a plan for a whole turn, and how a position goes on from there.

``plan(floor, seat, ...)`` looks through the turn's lines with a beam. A line is a list of moves; an attack is one
step (who goes, and the blocks ``best_blocks`` expects). A line's worth is what the judge says of the position after its
turn has ended. ``carry_on`` plays a dealt world on with a quick player on both sides for a few turns, and asks the judge.
"""
from __future__ import annotations

import itertools
import random
from dataclasses import dataclass
from typing import Callable, Collection, Mapping, Optional

from src.ai.finance.judge import Judge, chance
from src.ai.finance.win import look
from src.ai.finance.worth import WEIGHTS, Weights, capital_worth, piece_worth
from src.engine import finance_core as C
from src.engine.finance_core import HIDDEN, Floor, Move, Piece


@dataclass(frozen=True)
class Level:
    width: int          # lines kept at each step of the turn
    nodes: int          # positions looked at in one turn
    lines: int = 0      # the best of them that are then played on (0: the best is taken as it is) ...
    tries: int = 0      # ... so many times in all
    ahead: int = 4      # ... for so many turns of either side, and judged there
    trust: float = 10.0 # what the judge says of a line counts as so many tries of it
    worlds: int = 1     # deals of the hidden cards the lines are looked for in, where an order lies face down
    sure: int = 0       # positions looked at for a win that is sure in this turn, and for one of theirs in the next (0: neither)
    looks: int = 1      # how often in one turn it may look on from where a line has brought it, before it ends the turn there


STEP = 0.004            # of two lines that end alike, the shorter
MOVED = 0.05            # what it has to be worth to carry a Debt from one Trader to another: nobody does that for fun
OPEN = 0.02             # what a Cash still in hand is worth while the turn goes on
LEAST = 120             # positions a plan looks at whatever the clock says: a few hundredths of a second, and all that Regular ever has


# ---------------------------------------------------------------- blocks

def _blow(p: Piece, n: int) -> int:
    return n + 2 if p.card.name == "Hedgehog" else n


def best_blocks(f: Floor, w: Weights = WEIGHTS) -> dict[str, str]:
    """attacker -> blocker, as a sensible defender would: good trades first, then what must be stopped to live."""
    foe = 1 - f.active
    attackers = [p for p in map(f.find, f.sent) if p is not None]
    free = [b for b in f.seats[foe].floor if not b.spent]
    capital = f.seats[foe].capital
    if not free:
        return {}
    auras = f.auras()
    numbers = [(a, n, _blow(a, n), f.health(a, auras), piece_worth(f, a, auras, w)) for a in attackers for n in (f.attack(a, auras),)]
    theirs = [(b, _blow(b, f.attack(b, auras)), f.health(b, auras), piece_worth(f, b, auras, w)) for b in free]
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
    auras = f.auras()
    ready = [(p, n) for p in f.seats[seat].floor if f.can_attack(p) for n in (f.attack(p, auras),) if n > 0]
    if not ready:
        return []
    if len(ready) <= 4:
        return [tuple([p.id for p, _ in c]) for n in range(1, len(ready) + 1) for c in itertools.combinations(ready, n)]
    past = {p.id for p, _ in ready if f.has(p, C.SLIPS)}
    ready.sort(key=lambda x: (-x[1] - (3 if x[0].id in past else 0), x[0].id))
    big = [p.id for p, _ in ready]
    cheap = [p.id for _, _, p in sorted([(piece_worth(f, p, auras), p.id, p) for p, _ in ready], key=lambda x: x[:2])]
    sets = {(cid,) for cid in big}
    for n in range(2, len(big) + 1):
        sets.add(tuple(big[:n]))
        sets.add(tuple(sorted(cheap[:n], key=big.index)))
    if past:
        sets.add(tuple([cid for cid in big if cid in past]))
    for k in range(len(big)):
        sets.add(tuple(big[:k] + big[k + 1:]))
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
            if (card.name, move[2]) in seen or card.single and any(p.card is card for p in s.fixtures):
                continue
            seen.add((card.name, move[2]))
        out.append((move,))
    if not f.fought:
        for chosen in attack_sets(f, seat):
            out.append(tuple(("send", c) for c in chosen) + (("fight",),))
    return out


def take(f: Floor, moves: tuple[Move, ...]) -> bool:
    """Make a step on ``f``, the other seat blocking as it should; False when it is refused."""
    for move in moves:
        if C.apply(f, move) is not None:
            return False
    if f.phase == "block":
        answer_block(f)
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
    cut: int = 0        # how many of the moves it takes until one turns something up, after which it may go another way (0: none does)
    sure: bool = False  # it wins whatever is hidden and whatever they do: to be made as it stands, up to where they answer


def ended(f: Floor, seat: int, j: Judge) -> float:
    """What ``f`` is worth to ``seat`` once this turn has ended."""
    g = f.copy()
    if g.winner is None:
        C.apply(g, ("end",))
    return j.value(g, seat)


def plan(f: Floor, seat: int, level: Level, j: Judge, no_debt: bool = False,
         clock: Optional[Callable[[], bool]] = None, been: Collection[tuple] = (), paid: Collection[str] = ()) -> list[Line]:
    """The best lines for the rest of ``seat``'s turn from ``f``, best first (each the moves to make, "end" left out).
    ``been``: where the turn has stood already, as ``look`` has it: it does not go round in a circle. ``paid``: the Traders
    that have been repaid in it."""
    start = f.copy()
    beam = [Line((), start, ended(start, seat, j))]
    lines = list(beam)
    seen = {look(start, seat), *been}
    left = level.nodes
    while beam and left > 0:
        grown: list[tuple[float, Line]] = []
        for line in beam:
            repaid = frozenset([step[0][1] for step in line.moves if step[0][0] == "repay"]).union(paid)
            for step in steps(line.floor, seat, no_debt, repaid):
                if left <= 0:
                    break
                child = line.floor.copy()
                left -= 1
                if not take(child, step):
                    continue
                key = look(child, seat)
                if key in seen:
                    continue
                seen.add(key)
                moves = line.moves + (step,)
                cut = line.cut
                if not cut and (C.may_spring(line.floor, step[-1]) or C.drew(line.floor, child)):
                    cut = len(moves)
                next_ = Line(moves, child, ended(child, seat, j) - STEP * len(moves), cut)
                if child.winner is not None:
                    if child.winner == seat:
                        return [next_]
                    continue
                lines.append(next_)
                grown.append((next_.value + OPEN * min(child.seats[seat].cash, 6), next_))
            if clock is not None and level.nodes - left >= LEAST and clock():
                left = 0
        grown.sort(key=lambda x: -x[0])
        beam = [x[1] for x in grown[:level.width]]
    lines.sort(key=lambda x: -x.value)
    return lines


def made(f: Floor, moves: tuple[tuple[Move, ...], ...], seat: int, j: Judge) -> Optional[Line]:
    """These steps from ``f`` as a line; None where one of them cannot be done."""
    g, cut = f.copy(), 0
    for n, step in enumerate(moves, 1):
        before = g
        g = g.copy()
        if not take(g, step):
            return None
        if not cut and (C.may_spring(before, step[-1]) or C.drew(before, g)):
            cut = n
    return Line(moves, g, ended(g, seat, j) - STEP * len(moves), cut)


def plain(f: Floor, line: Line, seat: int, j: Judge) -> Line:
    """``line`` from ``f`` without what it borrows on one Trader only to repay as much on another, where that comes to
    next to nothing."""
    least = line.value - MOVED
    while True:
        moves = [step[0] for step in line.moves]
        for i, k in itertools.product([i for i, m in enumerate(moves) if m[0] == "borrow"], [k for k, m in enumerate(moves) if m[0] == "repay"]):
            n = min(moves[i][2], moves[k][2])
            less = [(*m[:2], m[2] - n) if at in (i, k) else None for at, m in enumerate(moves)]
            fewer = made(f, tuple([step if new is None else (new,) for step, new in zip(line.moves, less) if new is None or new[2]]), seat, j)
            if fewer is not None and fewer.floor.winner is None and fewer.value >= least:
                line = fewer
                break
        else:
            return line


ENOUGH = 0.01           # a step of the quick player has to better the position by this much
NEXT = 6                # ... and so many of the steps looked at together are tried one after the other
PATIENCE = 2            # of its steps in a row that did not, after which it stops


def quick_turn(f: Floor, j: Judge, no_debt: bool = False) -> Floor:
    """The active seat plays its turn, always taking the step that leaves it best, up to where it would end the turn. Of
    the steps looked at together it goes on to the next best at once, while that one still betters the position."""
    seat = f.active
    top = ended(f, seat, j)
    best, waits = f, 0
    while waits < PATIENCE:
        found: list[tuple[float, int, tuple[Move, ...], Floor]] = []
        for step in steps(f, seat, no_debt):
            child = f.copy()
            if not take(child, step):
                continue
            v = ended(child, seat, j) + OPEN * min(child.seats[seat].cash, 6)
            if child.winner is not None:
                if child.winner == seat:
                    return child
                continue
            found.append((-v, len(found), step, child))
        if not found:
            break
        found.sort()
        f = found[0][3]
        v = ended(f, seat, j)
        if v <= top + ENOUGH:
            waits += 1
            continue
        best, top, waits = f, v, 0
        for _, _, step, _ in found[1:NEXT]:
            child = f.copy()
            if not take(child, step):
                continue
            if child.winner is not None:
                if child.winner == seat:
                    return child
                continue
            v = ended(child, seat, j)
            if v > top + ENOUGH:
                best = f = child
                top = v
    return best


def carry_on(f: Floor, seat: int, turns: int, j: Judge) -> float:
    """``seat``'s chance when both sides play ``turns`` more turns, the one running included, each taking the first good
    line it sees. Uses ``f`` up."""
    while f.winner is None and turns > 0:
        if f.ask is not None:
            C.apply(f, ("pick", max(range(len(f.ask.options)), key=lambda i: f.ask.options[i][1].cost)))
        elif f.phase == "deal":
            C.apply(f, ("keep",))
        elif f.phase == "block":
            answer_block(f)
        else:
            for cid in list(f.sent):
                C.apply(f, ("back", cid))
            f = quick_turn(f, j)
            if f.winner is None:
                C.apply(f, ("end",))
                turns -= 1
    return chance(j.value(f, seat))


def redeal(f: Floor, seat: int, rng: random.Random, slept: Optional[Mapping[str, set[str]]] = None) -> None:
    """Deal again, in place, what ``seat`` cannot see: its library's order, the other seat's hand, library and
    face-down orders, and the days of the tape that are not shown yet. An id stays where it lies and gets another card,
    so what the seat does see (that a card lies there) does not change. ``slept``: by the id of a face-down order, what
    has happened over it and did not wake it; it is dealt none that waits for that."""
    me, foe = f.seats[seat], f.seats[1 - seat]
    own = sorted((card for _, card in me.library), key=lambda c: c.name)
    rng.shuffle(own)
    me.library = [(cid, card) for (cid, _), card in zip(me.library, own)]
    pool = sorted([c for _, c in foe.hand + foe.library] + [h.card for h in foe.hidden], key=lambda c: c.name)
    rng.shuffle(pool)
    down: list[Piece] = []
    for h in foe.hidden:
        taken = {d.card.name for d in down}
        could = [i for i, card in enumerate(pool) if card.kind == HIDDEN and card.name not in taken]
        no = slept.get(h.id, ()) if slept else ()
        at = next((i for i in could if pool[i].springs not in no), could[0])
        down.append(Piece(h.id, pool.pop(at), h.seat, h.owner))
    foe.hidden = down
    n = len(foe.hand)
    foe.hand = [(cid, card) for (cid, _), card in zip(foe.hand, pool)]
    foe.library = [(cid, card) for (cid, _), card in zip(foe.library, pool[n:])]
    shown = f.day + C.TAPE_SHOWN
    f.tape = f.tape[:shown] + C.roll_tape(rng, len(f.tape))[shown:]
