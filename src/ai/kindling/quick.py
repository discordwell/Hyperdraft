"""Kindling's quick player: a turn from rules of thumb, without looking ahead. It plays a position on for both sides when a
line is weighed by how it ends (``TableGame.play_out``), some milliseconds a match."""
from __future__ import annotations

import random
from math import exp
from typing import Optional

from src.ai.kindling.judge import judge, reach, worth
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
        return (_grow(st, who, side, rng) or _breathe(st, who, side) or _feed(st, who, side, rng) or _lay(side, rng) or _charm(st, who, side, foe, rng)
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


def _breathe(st: State, who: int, side: Side) -> Optional[Move]:
    """Cards instead of feeding, when there is little to feed."""
    if side.fed or len(side.hand) > 4 or C.feeds(st, who) != 1 or len(side.deck) < 8:
        return None
    return next((Move("play", id) for id, card in side.hand if len(card.does) > 1 and card.does[1].op == "fast"), None)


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
    elif op == "reap" and len(side.deck) > 6:
        done = [b for b in named if len(b.lights) > 1 and (not C.forms(st, b) and b is not side.front or b is side.front
                                                           and mine < hit and reach(st, 1 - who, 1) >= C.left(st, b))]
        return Move("play", id, (max(done, key=lambda b: len(b.lights)).id,)) if done else None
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
