"""Kindling's quick player: a turn from rules of thumb, without looking ahead. It plays a position on for both sides when a
line is weighed by how it ends (``TableGame.play_out``), some milliseconds a match."""
from __future__ import annotations

import random
from math import exp
from typing import Collection, Optional

from src.ai.kindling.judge import blow, judge, reach, worth
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, Held, Move, Side, State

#: what a light is worth where one is left behind
LIGHT = 2.6


def chance(st: State, me: int) -> float:
    """How likely ``me`` wins, guessed from the position."""
    if st.winner is not None:
        return 1.0 if st.winner == me else 0.0
    return 1.0 / (1.0 + exp(-judge(st, me)))


def play_on(st: State, me: int, rng: random.Random, turns: int = 6) -> float:
    """Play up to ``turns`` more turns and say how it stands for ``me`` then."""
    last = st.turn + turns
    while st.winner is None and st.turn < last:
        C.do(st, pick(st, rng))
    return chance(st, me)


def pick(st: State, rng: random.Random, kept: Collection[str] = ()) -> Move:
    """The next move. The cards of ``kept`` stay in the hand."""
    who, kind = C.to_move(st)
    side, foe = st.sides[who], st.sides[1 - who]
    if kind == "main":
        hand = [h for h in side.hand if h[0] not in kept] if kept else side.hand
        return (_grow(st, side, rng) or _feed(st, who, side, hand, rng) or _lay(side, hand, rng) or _power(st, who, side, rng)
                or _charm(st, who, side, foe, hand, rng) or _step(st, who, side, foe) or _rest(st, who, side, foe, hand)
                or _attack(st, who, side) or Move("end"))
    if kind == "promote":
        return Move("promote", max(side.bench, key=lambda b: _sent(st, who, b)).id)
    held = st.looking if kind == "take" else [h for h in side.hand if h[1].kind == C.KIN]
    return Move(kind, max(held, key=lambda h: h[1].health + rng.random() * 6)[0])


def _force(st: State, who: int, b: Being) -> int:
    return max((C.force(st, who, b, a) * a.times for a in b.form.attacks if len(b.lights) >= C.cost(st, who, a)), default=0)


def _lands(st: State, b: Being) -> int:
    """What ``b`` does to the enemy in front by coming forward."""
    return sum(d.n for p in C.traits(st, b).on.get("came", ()) for d in p.does if d.op == "hurt")


def _arrives(st: State, who: int, b: Being) -> int:
    """What ``b`` could take from the enemy in front if it came forward now."""
    stood, b.stood = b.stood, st.turn
    n = _force(st, who, b) + _lands(st, b)
    b.stood = stood
    return n


def _stands(st: State, who: int, b: Being) -> float:
    """How well ``b`` would do at the front: what it would take from them, less what they would take from it."""
    foe, mine = st.sides[1 - who], st.active == who
    hits = 0 if mine and b.asleep or st.turn == 1 else _arrives(st, who, b) if b is not st.sides[who].front else _force(st, who, b)
    fells = foe.front is not None and hits >= C.left(st, foe.front)
    does, takes = blow(st, 1 - who, foe.front, hits, 0.95 if mine else 0.4), reach(st, 1 - who, 1)
    return does - blow(st, who, b, takes, (0.3 if fells else 0.7) if mine else 0.9)


def _sent(st: State, who: int, b: Being) -> float:
    """How well ``b`` would do in the place of one that fell. It strikes in a turn to come, never now."""
    front = st.sides[1 - who].front
    lands = _lands(st, b) if front is not None else 0
    now, later = blow(st, 1 - who, front, lands, 1.0), 0.0
    if front is None or lands < C.left(st, front):
        later = blow(st, 1 - who, front, lands + _force(st, who, b), 0.4) - 0.4 * now
    return now + later - blow(st, who, b, reach(st, 1 - who, 1), 0.9)


def _grow(st: State, side: Side, rng: random.Random) -> Optional[Move]:
    best, found = -1.0, None
    for b in side.beings():
        for f in C.forms(st, b):
            if not C.why_not_grow(st, b, f):
                v = f.health + 3 * f.size + rng.random() * 4
                if v > best:
                    best, found = v, Move("grow", b.id, form=f.id)
    return found


def feeding(st: State, rng: random.Random) -> Optional[Move]:
    """What the side to move would feed now, if anything. Not each time the same."""
    who = C.to_move(st)[0]
    return _feed(st, who, st.sides[who], st.sides[who].hand, rng)


def _feed(st: State, who: int, side: Side, hand: list[Held], rng: random.Random) -> Optional[Move]:
    if C.feeds(st, who) <= 0:
        return None
    foods = [(g[0], g[1].ghost_lights, 1.5) for s in st.sides for g in s.ghosts]
    met = set()
    for id, card in hand:
        if card.id not in met:
            met.add(card.id)
            foods.append((id, card.lights, 0.6 * (len(card.lights) - 1) - (0.5 if card.kind == C.KIN else 0.0)))
    best, found = -9.0, None
    for b in side.beings():
        front = b is side.front
        grows = [(f, C.missing(b.lights, f.needs)) for f in C.forms(st, b)]
        short = max((C.cost(st, who, a) for a in b.form.attacks), default=0) - len(b.lights)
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


def _lay(side: Side, hand: list[Held], rng: random.Random) -> Optional[Move]:
    if len(side.bench) >= 3 and side.front is not None:
        return None
    mine = [id for id, card in hand if card.kind == C.KIN and not card.aim]
    return Move("lay", rng.choice(mine)) if mine else None


def _power(st: State, who: int, side: Side, rng: random.Random) -> Optional[Move]:
    for b in side.beings():
        if b.asleep:
            continue
        for n, p in enumerate(C.traits(st, b).once):
            if n in b.used:
                continue
            op = p.does[0].op
            if op == "eat ghost":
                ghosts = [g for s in st.sides for g in s.ghosts]
                if ghosts:
                    return Move("power", b.id, (max(ghosts, key=lambda g: g[1].size)[0],), n=n)
            elif op == "tuck":
                if len(side.deck) > 6 and len(side.hand) > 1 and rng.random() < 0.6:
                    return Move("power", b.id, (rng.choice(side.hand)[0],), n=n)
            elif op == "swap":
                m = _step(st, who, side, st.sides[1 - who], free=True)
                if m:
                    return Move("power", b.id, m.targets, n=n)
            elif op == "give":
                pair = _hands_over(st, side)
                if pair:
                    return Move("power", b.id, pair, n=n)
            elif op == "swallow":
                weak = [x for x in side.bench if x is not b and C.left(st, x) <= 2 and (b.hurt > 1 or x.lights)]
                if weak:
                    return Move("power", b.id, (weak[0].id,), n=n)
    return None


def _hands_over(st: State, side: Side) -> Optional[tuple[str, str]]:
    """One whose newest light would finish a form of another's, and that other."""
    for x in side.beings():
        needs = [f.needs for f in C.forms(st, x) if C.missing(x.lights, f.needs) == 1]
        for b in side.beings() if needs else ():
            if b is not x and b.lights and any(C.fits(x.lights + b.lights[-1:], needed) for needed in needs):
                spare = len(b.lights) > max((a.cost for a in b.form.attacks), default=0)
                if spare or b is not side.front and b.form.size <= x.form.size:
                    return b.id, x.id
    return None


def _charm(st: State, who: int, side: Side, foe: Side, hand: list[Held], rng: random.Random) -> Optional[Move]:
    front, facing = side.front, foe.front
    mine = _force(st, who, front) if front is not None and st.turn > 1 and not front.asleep else 0
    hit = C.left(st, facing) if facing is not None else 0
    for id, card in hand:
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


def _rests(card: Card) -> bool:
    """Whether it puts one of its own side to sleep."""
    return any(d.op == "sleep" and d.who != "foe" for d in card.does)


def _rest(st: State, who: int, side: Side, foe: Side, hand: list[Held]) -> Optional[Move]:
    """A charm that costs the front its attack, where the attack is worth less."""
    front = side.front
    if front is None:
        return None
    mine = 0 if front.asleep or st.turn == 1 else _force(st, who, front)
    if foe.front is None and mine or foe.front is not None and mine >= C.left(st, foe.front):
        return None
    threat, now = reach(st, 1 - who, 1), C.left(st, front)
    for id, card in hand:
        if card.kind != C.CHARM or not _rests(card) or not C.playable(st, who, card):
            continue
        op = card.does[0].op
        if op == "guard":
            fine = now <= threat < now + card.does[0].n
        else:
            fine = front.hurt > 0 and (now <= threat < C.health(st, front) or front.hurt > 2 * mine)
        if fine:
            return Move("play", id, (front.id,) if card.aim else ())
    return None


def _use(st: State, who: int, side: Side, foe: Side, id: str, card: Card, mine: int, hit: int) -> Optional[Move]:
    """The charm on what it is plainly good for, or None."""
    op, aim = card.does[0].op, card.aim[0] if card.aim else ""
    n = card.does[0].n if isinstance(card.does[0].n, int) else 0
    if _rests(card):  # the bench may sleep; for the front see ``_rest``
        hurt = [b for b in side.bench if b.hurt > 3] if op == "heal" else []
        return Move("play", id, (max(hurt, key=lambda b: b.hurt).id,)) if hurt else None
    if not card.aim:
        if op == "rage":
            fine = mine < hit <= mine + n and mine > 0
        elif op == "sleep":
            fine = side.front is not None and reach(st, 1 - who, 1) >= C.left(st, side.front) and mine < hit
        elif op == "feeds":
            fine = len(side.hand) > 2
        elif op == "gather":
            front, given = side.front, [b.lights[-1] for b in side.bench if b.lights]
            fine = front is not None and (any(C.missing(front.lights, f.needs) and C.fits(front.lights + tuple(given), f.needs) for f in C.forms(st, front))
                                          or len(front.lights) < max((a.cost for a in front.form.attacks), default=0) <= len(front.lights) + len(given))
        elif op == "heal":
            fine = sum(b.hurt > 1 for b in side.beings()) > 1
        elif op == "refill":
            fine = len(side.hand) < 4 and len(side.deck) > 4
        else:
            fine = op not in ("draw", "seek") or len(side.deck) > 6
        return Move("play", id) if fine else None
    able = C.reached(st, who, card.does, C.aimed(st, who, aim, None))
    if not able:
        return None
    if aim == "bench" and any(d.op == "swap" for d in card.does):
        m = _step(st, who, side, foe, free=True)
        return Move("play", id, m.targets) if m else None
    if aim in ("ghost", "any ghost"):
        ghosts = sorted((g for s in st.sides for g in s.ghosts if g[0] in able), key=lambda g: g[1].size)
        if op == "spend ghost":
            return Move("play", id, (ghosts[0][0],))
        if op == "back":
            return Move("play", id, (ghosts[-1][0],)) if len(side.bench) < 3 else None
        if op == "eat ghost" and side.beings():
            return Move("play", id, (ghosts[-1][0], max(side.beings(), key=lambda b: worth(st, who, b)).id))
        return None
    named = [b for b in (*foe.beings(), *side.beings()) if b.id in able]
    theirs = [b for b in named if b not in side.beings()]
    if op == "hurt":
        if not theirs:
            return None
        b = min(theirs, key=lambda b: C.left(st, b))
        if C.left(st, b) <= n or (foe.front is not None and mine < hit <= mine + n):
            return Move("play", id, (b.id if C.left(st, b) <= n else foe.front.id,))
    elif op == "swap" and theirs and mine > 0 and foe.front is not None:
        b = max(theirs, key=lambda b: blow(st, 1 - who, b, mine, 1.0))
        return Move("play", id, (b.id,)) if blow(st, 1 - who, b, mine, 1.0) > blow(st, 1 - who, foe.front, mine, 1.0) + 4 else None
    elif op in ("shrink", "unlight"):
        if not theirs:
            return None
        b = max(theirs, key=lambda b: (b.form.size, len(b.lights)))
        return Move("play", id, (b.id,)) if b.form.size > 1 or len(b.lights) > 2 else None
    elif op == "grow":
        grows = [(f.health + 3 * f.size, b.id, f.id) for b in side.beings() for f in C.forms(st, b) if C.missing(b.lights, f.needs)]
        return Move("play", id, (max(grows)[1],), form=max(grows)[2]) if grows else None
    elif op == "gulp" and len(side.deck) > 8:
        b = max(side.beings(), key=lambda b: (min((C.missing(b.lights, f.needs) for f in C.forms(st, b)), default=0), b is side.front))
        return Move("play", id, (b.id,))
    elif op == "dye":
        for b in named:
            for f in C.forms(st, b):
                if C.missing(b.lights, f.needs) == 1:
                    for light in f.needs:
                        if light in C.LIGHTS and light != b.lights[-1] and C.fits(b.lights[:-1] + (light,), f.needs):
                            return Move("play", id, (b.id,), light=light)
    elif op == "fall" and side.candles > 3 and len(side.hand) < 4 and side.bench:
        b = min(side.beings(), key=lambda b: worth(st, who, b))
        return Move("play", id, (b.id,)) if b.form.size == 1 else None
    elif op == "give" and aim == "foe lit" and side.beings():
        rich = max(foe.beings(), key=lambda b: (min(len(b.lights), n), b is foe.front, b.form.size))
        poor = max(side.beings(), key=lambda b: (min((C.missing(b.lights, f.needs) for f in C.forms(st, b)), default=0), b is side.front))
        return Move("play", id, (rich.id, poor.id)) if len(rich.lights) > 1 else None
    elif op == "give" and aim == "mine lit" and side.front is not None and side.bench:
        front = side.front
        if len(front.lights) > 1 and mine < hit and reach(st, 1 - who, 1) >= C.left(st, front):
            return Move("play", id, (front.id, max(side.bench, key=lambda b: worth(st, who, b)).id))
    return None


def _step(st: State, who: int, side: Side, foe: Side, free: bool = False) -> Optional[Move]:
    """The one of the bench who would do better at the front than who stands there."""
    front = side.front
    if front is None or not side.bench or foe.front is None or not free and C.why_not_step(st, who):
        return None
    best = max(side.bench, key=lambda b: _stands(st, who, b))
    lost = 0 if free else LIGHT * C.step_cost(st, who)
    return Move("step", front.id, (best.id,)) if _stands(st, who, best) > _stands(st, who, front) + lost + 1.0 else None


def _attack(st: State, who: int, side: Side) -> Optional[Move]:
    front, facing = side.front, st.sides[1 - who].front
    if front is None or front.asleep or st.turn == 1:
        return None
    able = [(C.force(st, who, front, a) * a.times, n) for n, a in enumerate(front.form.attacks) if len(front.lights) >= C.cost(st, who, a)]
    if not able:
        return None
    hits, n = max(able)
    attack = front.form.attacks[n]
    if (facing is not None and hits < C.left(st, facing) and C.own(st, facing, "sting") * attack.times >= C.left(st, front)
            and not any(d.op == "drain" for d in attack.does)):
        return None  # it would only sting itself to death
    aims = C.reached(st, who, attack.does, C.aimed(st, who, attack.aim, front)) if attack.aim else []
    return Move("attack", front.id, (_aim(st, who, attack.aim, aims),) if aims else (), n=n)


def _aim(st: State, who: int, aim: str, able: list[str]) -> str:
    """What an attack picks besides the front: their weakest, the best of its own, a crystal of the pile."""
    if aim == "pile":
        pile = dict(st.sides[who].pile)
        return max(able, key=lambda id: len(pile[id].lights))
    found = [b for s in st.sides for b in s.beings() if b.id in able]
    if aim == "bench":
        return max(found, key=lambda b: worth(st, who, b)).id
    return min(found, key=lambda b: C.left(st, b)).id
