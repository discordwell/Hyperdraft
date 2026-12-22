from __future__ import annotations
"""What a position of Kindling is worth to a side: candles first, then what has gone into its creatures, then what the next
blow of each side would do."""

from src.engine import kindling_core as C
from src.engine.kindling_core import Being, State

#: what a side's candles are worth: the last ones most
CANDLES = (0.0, 20.0, 36.0, 49.0, 60.0, 70.0, 79.0)
SIZE = {1: 0.0, 2: 3.5, 3: 8.0}


def reach(st: State, side: int, more: int = 1) -> int:
    """The most the front could do in its next attack with ``more`` lights of any colour, grown if that lets it."""
    b = st.sides[side].front
    if b is None or b.asleep:
        return 0
    held, form, grew = b.lights, b.form, b.grew
    best = 0
    for f in (form, *C.forms(st, b)):
        if f is not form and C.missing(held, f.needs) > more:
            continue
        b.form = f
        b.lights = held + ("any",) * more
        for a in f.attacks:
            if a.cost <= len(b.lights):
                n = C.force(st, side, b, a) * a.times
                if n > best:
                    best = n
    b.form, b.lights = form, held
    return best


def worth(st: State, side: int, b: Being) -> float:
    """A creature: what has gone into it, how near it is to its next form, less for what it has suffered."""
    full, now = C.health(st, b), C.left(st, b)
    n = len(b.lights)
    v = 2.5 + 2.6 * min(n, 4) + 0.8 * max(0, n - 4) + SIZE[b.form.size] + 1.5 * len(b.gifts)
    grows = C.forms(st, b)
    if grows:
        nearest = min([C.missing(b.lights, f.needs) for f in grows])
        if nearest < 2:
            v += (2 - nearest) * 1.2
    v *= 0.4 + 0.6 * now / full
    return v - 1.2 * min(b.burn, 3) - (1.5 if b.asleep else 0.0) + 0.4 * b.guard


def judge(st: State, me: int) -> float:
    v = 0.0
    for i, sign in ((me, 1.0), (1 - me, -1.0)):
        s = st.sides[i]
        half = CANDLES[max(0, min(s.candles, 6))] + 1.6 * min(len(s.hand), 9) + 1.2 * min(len(s.ghosts), 4)
        for b in s.beings():
            half += worth(st, i, b)
        if not s.bench:
            half -= 5.0
        half += 0.15 * len(s.deck)
        v += sign * half
    turn = C.to_move(st)
    if turn is None:
        return v
    n = turn[0] if turn[1] in ("main", "take") else st.active
    first, then = reach(st, n), reach(st, 1 - n)
    v += (1.0 if n == me else -1.0) * (_blow(st, 1 - n, first, 0.8) - _blow(st, n, then, 0.35))
    return v


def _blow(st: State, side: int, n: int, sure: float) -> float:
    """What a blow of ``n`` to this side's front would be worth to the other."""
    s = st.sides[side]
    b = s.front
    if b is None:
        return sure * (CANDLES[s.candles] - CANDLES[max(0, s.candles - 1)]) if n else 0.0
    now = C.left(st, b)
    if n < now:
        return sure * 0.75 * n
    out = min(s.candles, max(1, b.form.size - C.own(st, b, "dim")))
    if out >= s.candles:
        return sure * 400.0
    return sure * (CANDLES[s.candles] - CANDLES[s.candles - out] + worth(st, side, b) - 2.0)

"""Kindling's quick player: a turn from rules of thumb, without looking ahead. It plays a position on for both sides when a
line is weighed by how it ends (``TableGame.play_out``), some milliseconds a match."""

import random
from math import exp
from typing import Optional

from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, Move, Side, State

#: how fast a lead in ``judge`` becomes a sure win
SCALE = 28.0


def chance(st: State, me: int) -> float:
    """How likely ``me`` wins, guessed from the position."""
    if st.winner is not None:
        return 1.0 if st.winner == me else 0.0
    return 1.0 / (1.0 + exp(-max(-300.0, min(300.0, judge(st, me))) / SCALE))


def play_on(st: State, me: int, rng: random.Random, turns: int = 6) -> float:
    """Play up to ``turns`` more turns and say how it stands for ``me`` then."""
    last = st.turn + turns
    while st.winner is None and st.turn < last:
        C.do(st, pick(st, rng))
    return chance(st, me)


def pick(st: State, rng: random.Random) -> Move:
    who, kind = C.to_move(st)
    side, foe = st.sides[who], st.sides[1 - who]
    if kind == "main":
        return (_grow(st, who, side, rng) or _feed(st, who, side, rng) or _lay(side, rng) or _charm(st, who, side, foe, rng)
                or _step(st, who, side, foe) or _attack(st, who, side) or Move("end"))
    if kind == "promote":
        hit = 0 if foe.front is None else C.left(st, foe.front)
        return Move("promote", max(side.bench, key=lambda b: worth(st, who, b) + (6.0 if _force(st, who, b) >= hit else 0.0)).id)
    held = st.looking if kind == "take" else [h for h in side.hand if h[1].kind == C.KIN]
    return Move(kind, max(held, key=lambda h: h[1].health + rng.random() * 6)[0])


def _force(st: State, who: int, b: Being) -> int:
    return max((C.force(st, who, b, a) * a.times for a in b.form.attacks if len(b.lights) >= a.cost), default=0)


def _grow(st: State, who: int, side: Side, rng: random.Random) -> Optional[Move]:
    best, found = -1.0, None
    for b in side.beings():
        for f in C.forms(st, b):
            if not C.why_not_grow(st, b, f):
                v = f.health + 3 * f.size + rng.random() * 4
                if v > best:
                    best, found = v, Move("grow", b.id, form=f.id)
    return found


def _feed(st: State, who: int, side: Side, rng: random.Random) -> Optional[Move]:
    if C.feeds(st, who) <= 0:
        return None
    foods = [(g[0], g[1].ghost_lights, 1.5) for s in st.sides for g in s.ghosts]
    met = set()
    for id, card in side.hand:
        if card.id not in met:
            met.add(card.id)
            foods.append((id, card.lights, 0.6 * (len(card.lights) - 1) - (0.5 if card.kind == C.KIN else 0.0)))
    best, found = -9.0, None
    for b in side.beings():
        front = b is side.front
        grows = [(f, C.missing(b.lights, f.needs)) for f in C.forms(st, b)]
        short = max((a.cost for a in b.form.attacks), default=0) - len(b.lights)
        for id, lights, v in foods:
            held = b.lights + lights
            for f, lacked in grows:
                lacks = C.missing(held, f.needs)
                if lacks < lacked:
                    v = max(v, v + 1.5 * (lacked - lacks) + (2.0 if not lacks else 0.0))
            if short > 0:
                v += (1.2 if front else 0.5) * min(short, len(lights))
            v += (0.7 if front else 0.0) + 0.4 * b.form.size + rng.random()
            if v > best:
                best, found = v, Move("feed", id, (b.id,))
    return found


def _lay(side: Side, rng: random.Random) -> Optional[Move]:
    if len(side.bench) >= 3 and side.front is not None:
        return None
    mine = [id for id, card in side.hand if card.kind == C.KIN and not card.aim]
    return Move("lay", rng.choice(mine)) if mine else None


def _charm(st: State, who: int, side: Side, foe: Side, rng: random.Random) -> Optional[Move]:
    front, facing = side.front, foe.front
    mine = _force(st, who, front) if front is not None and st.turn > 1 and not front.asleep else 0
    hit = C.left(st, facing) if facing is not None else 0
    for id, card in side.hand:
        if card.kind == C.PLACE:
            if st.place is None or st.place[1] is not card:
                return Move("play", id)
            continue
        if card.kind == C.KIN or not card.does or not C.playable(st, who, card):
            continue
        m = _use(st, who, side, foe, id, card, mine, hit)
        if m is not None:
            return m
    return None


def _use(st: State, who: int, side: Side, foe: Side, id: str, card: Card, mine: int, hit: int) -> Optional[Move]:
    """The charm on what it is plainly good for, or None."""
    op, aim = card.does[0].op, card.aim[0] if card.aim else ""
    n = card.does[0].n if isinstance(card.does[0].n, int) else 0
    if not card.aim:
        if op == "rage":
            fine = mine < hit <= mine + n and mine > 0
        elif op == "sleep":
            fine = side.front is not None and reach(st, 1 - who, 1) >= C.left(st, side.front) and mine < hit
        elif op == "feeds":
            fine = len(side.hand) > 2
        elif op == "heal":
            fine = sum(b.hurt > 1 for b in side.beings()) > 1
        elif op == "reap":
            fine = len(side.deck) > 8 and len(side.front.lights) > 1 and mine < min(hit, 4)
        elif op == "refill":
            fine = len(side.hand) < 4 and len(side.deck) > 4
        else:
            fine = op != "draw" or len(side.deck) > 6
        return Move("play", id) if fine else None
    able = C.aimed(st, who, aim, None)
    if not able:
        return None
    named = [b for b in (*foe.beings(), *side.beings()) if b.id in able]
    theirs = [b for b in named if b not in side.beings()]
    if op == "hurt":
        if not theirs:
            return None
        b = min(theirs, key=lambda b: C.left(st, b))
        if C.left(st, b) <= n or (foe.front is not None and mine < hit <= mine + n):
            return Move("play", id, (b.id if C.left(st, b) <= n else foe.front.id,))
    elif op == "swap" and aim == "foe bench" and theirs and 0 < mine < hit:
        b = min(theirs, key=lambda b: C.left(st, b))
        return Move("play", id, (b.id,)) if C.left(st, b) <= mine else None
    elif op in ("shrink", "unlight"):
        if not theirs:
            return None
        b = max(theirs, key=lambda b: (b.form.size, len(b.lights)))
        return Move("play", id, (b.id,)) if b.form.size > 1 or len(b.lights) > 2 else None
    elif op == "heal" and named:
        b = max(named, key=lambda b: b.hurt)
        return Move("play", id, (b.id,)) if b.hurt >= min(n, 5) > 0 and b in side.beings() else None
    elif op == "grow":
        grows = [(f.health + 3 * f.size, b.id, f.id) for b in side.beings() for f in C.forms(st, b) if C.missing(b.lights, f.needs)]
        return Move("play", id, (max(grows)[1],), form=max(grows)[2]) if grows else None
    elif op == "gulp" and len(side.deck) > 8:
        b = max(side.beings(), key=lambda b: (min((C.missing(b.lights, f.needs) for f in C.forms(st, b)), default=0), b is side.front))
        return Move("play", id, (b.id,))
    elif op == "spend ghost":
        return Move("play", id, (able[0],))
    elif op == "dye":
        for b in named:
            for f in C.forms(st, b):
                if C.missing(b.lights, f.needs) == 1:
                    for light in f.needs:
                        if light in C.LIGHTS and light != b.lights[-1] and C.fits(b.lights[:-1] + (light,), f.needs):
                            return Move("play", id, (b.id,), light=light)
        return None
    elif op == "fall" and side.candles > 3 and len(side.hand) < 4 and side.bench:
        b = min(side.beings(), key=lambda b: worth(st, who, b))
        return Move("play", id, (b.id,)) if b.form.size == 1 else None
    elif op == "swap" and aim == "bench":
        m = _step(st, who, side, foe, free=True)
        return Move("play", id, m.targets) if m else None
    elif op == "give" and aim == "foe lit" and side.beings():
        rich = max(foe.beings(), key=lambda b: (min(len(b.lights), n), b is foe.front, b.form.size))
        poor = max(side.beings(), key=lambda b: (min((C.missing(b.lights, f.needs) for f in C.forms(st, b)), default=0), b is side.front))
        return Move("play", id, (rich.id, poor.id)) if len(rich.lights) > 1 else None
    elif op == "back":
        return Move("play", id, (able[0],)) if len(side.bench) < 3 else None
    elif op == "eat ghost":
        return Move("play", id, (able[0], max(side.beings(), key=lambda b: worth(st, who, b)).id)) if side.beings() else None
    return None


def _step(st: State, who: int, side: Side, foe: Side, free: bool = False) -> Optional[Move]:
    front = side.front
    if front is None or not side.bench or foe.front is None or not free and C.why_not_step(st, who):
        return None
    hit, now = C.left(st, foe.front), _force(st, who, front)
    if now >= hit:
        return None
    best = max(side.bench, key=lambda b: (_force(st, who, b), C.left(st, b)))
    does = _force(st, who, best)
    threat = reach(st, 1 - who, 1)
    if does >= hit or (threat >= C.left(st, front) and front.form.size >= best.form.size and does >= now - 1):
        return Move("step", front.id, (best.id,))
    return None


def _attack(st: State, who: int, side: Side) -> Optional[Move]:
    front = side.front
    if front is None or front.asleep or st.turn == 1:
        return None
    able = [(C.force(st, who, front, a) * a.times, n) for n, a in enumerate(front.form.attacks) if len(front.lights) >= a.cost]
    if not able:
        return None
    n = max(able)[1]
    aim = front.form.attacks[n].aim
    aims = C.aimed(st, who, aim, front) if aim else []
    return Move("attack", front.id, (aims[0],) if aims else (), n=n)

"""Kindling's opponent. It makes up many whole turns, most of them the quick player's (``quick.py``) with a surprise here and
there, plays each on for a few turns in deals of what is hidden, and takes the one that ends best."""

import random
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.kindling.port import SIDE, KindlingGame, move_id, redeal
from src.engine import kindling_core as C
from src.engine.kindling_core import Move, State

LONGEST = 30  # moves of one turn
Line = tuple[Move, ...]


@dataclass(frozen=True)
class Effort:
    """``turns`` made up, each played on in ``deals`` deals for ``ahead`` turns; ``odd`` is how often a move in a made-up
    turn is any legal one. ``seconds`` is the most a move may take at the table."""

    turns: int
    deals: int
    ahead: int = 2
    odd: float = 0.12
    seconds: float = 3.0
    tidy: int = 0  # deals in which the best turn is looked at again without each of its moves


REGULAR = Effort(turns=12, deals=2, odd=0.05, seconds=1.0, tidy=4)
HARD = Effort(turns=120, deals=12, tidy=12)


class Bot:
    def __init__(self, seat: str, effort: Effort, rng: random.Random):
        self.seat, self.effort, self.rng = seat, effort, rng
        self.clock: Optional[Callable[[], float]] = None  # at the table: gives seconds
        self._line: list[Move] = []  # what is left of the turn it chose
        self._turn = -1

    def decide(self, game: KindlingGame, decision: Decision, port: GamePort) -> Action:
        chosen = move_id(self.move(game.st))
        return next(a for a in port.legal(game, decision) if a.id == chosen)

    def move(self, st: State) -> Move:
        able = C.moves(st)
        if len(able) == 1:
            return able[0]
        if self._turn != st.turn or not self._line or self._line[0] not in able:
            best = self.weigh(st, self.lines(st))[0][0]
            self._turn, self._line = st.turn, list(self.tidied(st, best) if self.effort.tidy else best)
        return self._line.pop(0)

    def tidied(self, st: State, line: Line) -> Line:
        """The line without a move it is no worse without: a made-up turn may hold one that does nothing."""
        lines = [line] + [line[:i] + line[i + 1:] for i, m in enumerate(line[:-1]) if m.kind in ("play", "power", "step", "feed")]
        who, seeds = C.to_move(st)[0], [self.rng.getrandbits(32) for _ in range(self.effort.tidy)]
        fared = [sum(self._fares(st, who, x, seed) for seed in seeds) for x in lines]
        best = max(range(len(lines)), key=lambda i: (fared[i], i))
        return lines[best]

    def lines(self, st: State) -> list[Line]:
        """Ways to go on from here, each up to the first card it turns up."""
        who, kind = C.to_move(st)
        if kind != "main":
            return [(m,) for m in C.moves(st)]
        found: dict[Line, None] = {}
        for n in range(self.effort.turns):
            world = st.copy()
            redeal(world, who, self.rng)
            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float) -> Line:
        turn, cards, line = st.turn, len(st.sides[who].deck), []
        while st.winner is None and st.turn == turn and len(line) < LONGEST and C.to_move(st)[0] == who:
            move = None
            if self.rng.random() < odd:
                able = [m for m in C.moves(st) if m.kind not in ("end", "attack")]
                move = self.rng.choice(able) if able else None
            line.append(move or pick(st, self.rng))
            C.do(st, line[-1])
            if len(st.sides[who].deck) != cards:
                break
        return tuple(line)

    def weigh(self, st: State, lines: list[Line], until: Optional[float] = None) -> list[tuple[Line, float]]:
        """The lines with how they fare, best first. All meet the same deals; the worse half drops out twice."""
        if len(lines) == 1:
            return [(lines[0], 0.5)]
        if until is None and self.clock is not None:
            until = self.clock() + self.effort.seconds
        who, fared = C.to_move(st)[0], [0.0] * len(lines)
        alive, out, deals = list(range(len(lines))), [], 0
        for upto in (max(1, self.effort.deals // 4), max(1, self.effort.deals // 2), self.effort.deals):
            while deals < upto and (until is None or not deals or self.clock() < until):
                seed, deals = self.rng.getrandbits(32), deals + 1
                for i in alive:
                    fared[i] += self._fares(st, who, lines[i], seed)
            alive.sort(key=lambda i: (-fared[i], i))
            if upto < self.effort.deals and len(alive) > 3:
                half = (len(alive) + 1) // 2
                out = [(lines[i], fared[i] / deals) for i in alive[half:]] + out
                alive = alive[:half]
        return [(lines[i], fared[i] / deals) for i in alive] + out

    def _fares(self, st: State, who: int, line: Line, seed: int) -> float:
        world, rng = st.copy(), bot_rng(seed)
        redeal(world, who, rng)
        for move in line:
            if move not in C.moves(world):
                return -1.0
            C.do(world, move)
        return play_on(world, who, rng, self.effort.ahead)
