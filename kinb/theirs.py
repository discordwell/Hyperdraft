from __future__ import annotations
"""What a position of Kindling is worth to a side: candles first, then what has gone into its creatures, then what the next
blow of each side would do."""

import json
from pathlib import Path
from typing import Any, Optional

from src.cards.kindling import BOOK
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
    """How a match stands for ``me``, as the logit of its chance to win. ``worths.json`` holds what each fact of a position
    turned out to be worth over some thousand matches of the bot with itself, for the side to move and for the other."""
    turn = C.to_move(st)
    n = st.active if turn is None or turn[1] == "promote" else turn[0]
    z = WORTHS.even + _half(st, n, WORTHS.mover) + _half(st, 1 - n, WORTHS.other)
    return z if n == me else -z


def _half(st: State, i: int, w: "Half") -> float:
    s, foe = st.sides[i], st.sides[1 - i]
    z = w.candles[max(0, min(6, s.candles))] + w.hand[min(len(s.hand), 10)] + w.deck[min(len(s.deck), 40)] + w.bench[len(s.bench)]
    if s.ghosts:
        z += w.ghosts * min(4, len(s.ghosts)) + w.ghost_lights * sum([g[1].size for g in s.ghosts])
    front = s.front
    if front is None:
        z += w.no_front
    for b in s.beings():
        form, lights, n = b.form, b.lights, len(b.lights)
        there, whole = w.forms[form.id][b is front]
        z += there + whole * C.left(st, b) / C.health(st, b) + w.lights[min(n, 12)] + w.gifts * len(b.gifts)
        if b.burn:
            z += w.burn * min(b.burn, 3)
        if b.asleep:
            z += w.asleep
        grows = C.forms(st, b)
        if grows:
            z += w.near[form.size][min(2, min([C.missing(lights, f.needs) for f in grows]))]
        if b is front and n < min([a.cost for a in form.attacks], default=9):
            z += w.cannot
    facing = foe.front
    if facing is None:
        return z + w.open
    n, now, size = reach(st, i), C.left(st, facing), facing.form.size
    if n < now:
        return z + w.dent * n / max(1, now) * size
    if max(1, size - C.own(st, facing, "dim")) >= foe.candles:
        z += w.wins
    return z + w.fells[size]


class Half:
    """What the facts of one side are worth: ``fitted`` by name, laid out for a quick look."""

    def __init__(self, fitted: dict[str, float]):
        w = lambda name: fitted.get(name, 0.0)
        self.candles = [w(f"c{n}") for n in range(7)]
        self.hand = [w("hand") * n + w("hand4") * min(n, 4) for n in range(11)]
        self.deck = [w("deck") * n + sum(w(f"d{k}") for k in (0, 3, 7, 12) if n <= k) for n in range(41)]
        self.bench = [w("bench") * n + (0.0 if n else w("nobench")) for n in range(C.BENCH + 1)]
        self.lights = [w("lights") * min(n, 4) + w("more") * max(0, n - 4) for n in range(13)]
        self.ghosts, self.ghost_lights, self.gifts, self.burn = w("ghosts"), w("glights"), w("gifts"), w("burn")
        self.asleep, self.no_front, self.cannot, self.open = w("asleep"), w("nofront"), w("cannot"), w("open")
        self.dent, self.wins = w("dent"), w("wins")
        self.fells = [w(f"fells{n}") for n in range(4)]
        self.near = [[w(f"near{size}_{n}") for n in range(3)] for size in range(4)]
        self.forms = {card.id: [(w(f"{at}size{card.size}") + w(f"form_{card.id}"), w(f"{at}left{card.size}") + w(f"left_{card.id}"))
                                for at in "BF"] for card in BOOK.cards.values() if card.kind == C.KIN}


class Worths:
    def __init__(self, fitted: dict[str, Any]):
        self.even: float = fitted["even"]
        self.mover, self.other = Half(fitted["mover"]), Half(fitted["other"])


WORTHS = Worths(json.loads(Path("/tmp/kinb/worths_cur.json").read_text()))


def blow(st: State, side: int, b: Optional[Being], n: int, sure: float) -> float:
    """What a blow of ``n`` to ``b``, were it this side's front, would be worth to the other."""
    s = st.sides[side]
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
from typing import Collection, Optional

from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, Held, Move, Side, State

#: what a light is worth where one is left behind
LIGHT = 2.6


# ── Learned ──────────────────────────────────────────────────────────────────
FILE = Path("/tmp/kinb/judge_strong.json")
WEIGHTS: dict[str, float] = json.loads(FILE.read_text()) if FILE.exists() else {}
LATE = 24.0  # the turn, counting both sides', from which the late weights hold whole


def features(st: State) -> dict[str, float]:
    """The position at the start of a turn, as the side whose turn it is has it over the other. Both hands count by their
    cards: only for a dealt world, never for a match with a hand somebody must not see."""
    me, late = st.active, min(1.0, st.turn / LATE)
    out: dict[str, float] = {"turn": 1.0, "late.turn": late}

    def add(name: str, x: float = 1.0, both: bool = False) -> None:
        out[name] = out.get(name, 0.0) + x
        if both:
            out["late." + name] = out.get("late." + name, 0.0) + x * late

    for i, sign in ((me, 1.0), (1 - me, -1.0)):
        s, foe = st.sides[i], st.sides[1 - i]
        add(f"candles.{max(0, s.candles)}", sign, True)
        add(f"hand.{min(len(s.hand), 9)}", sign)
        add("hand", sign * len(s.hand) / 5, True)
        add(f"deck.{min(len(s.deck), 8)}", sign)
        add("ghosts", sign * min(len(s.ghosts), 5))
        add(f"bench.{len(s.bench)}", sign)
        for _, card in s.hand:
            add(f"hold.{card.id}", sign)
        for b in s.beings():
            where = "front" if b is s.front else "bench"
            now, lights = C.left(st, b), len(b.lights)
            add(f"form.{b.form.id}", sign)
            add(f"{where}.size.{b.form.size}", sign, True)
            add(f"{where}.left", sign * now / 5, True)
            add(f"{where}.lights.{min(lights, 6)}", sign)
            add("lights", sign * lights / 3, True)
            add("worth", sign * worth(st, i, b) / 10, True)
            add("whole", sign * now / max(1, C.health(st, b)))
            grows = C.forms(st, b)
            if grows:
                add(f"{where}.lacks.{min(4, min(C.missing(b.lights, f.needs) for f in grows))}", sign)
            for gift in b.gifts:
                add(f"gift.{gift}", sign)
            add("burn", sign * min(b.burn, 4))
            add("guard", sign * b.guard)
            if b.asleep:
                add(f"{where}.asleep", sign)
        who = "me" if i == me else "foe"  # the next blow of either side, which does not weigh the same for both
        blow = reach(st, i, 1)
        if foe.front is not None:
            now, goes = C.left(st, foe.front), min(max(foe.candles, 0), foe.front.form.size)
            add(f"{who}.blow", min(1.0, blow / max(1, now)))
            if blow >= now:
                add(f"{who}.fells.{foe.front.form.size}")
                add(f"{who}.wins", float(goes >= foe.candles))
        else:
            add(f"{who}.free", float(blow > 0))
    if st.place is not None:
        add(f"place.{st.place[1].id}", 1.0 if st.place[0] == me else -1.0)
    return out


def chance(st: State, me: int) -> float:
    """How likely ``me`` wins, from the start of a turn."""
    if st.winner is not None:
        return 1.0 if st.winner == me else 0.0
    get, z = WEIGHTS.get, 0.0
    for name, x in features(st).items():
        z += get(name, 0.0) * x
    p = 1.0 / (1.0 + exp(-max(-30.0, min(30.0, z))))
    return p if st.active == me else 1.0 - p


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
        return Move("promote", max(side.bench, key=lambda b: _stands(st, who, b)).id)
    held = st.looking if kind == "take" else [h for h in side.hand if h[1].kind == C.KIN]
    return Move(kind, max(held, key=lambda h: h[1].health + rng.random() * 6)[0])


def _force(st: State, who: int, b: Being) -> int:
    return max((C.force(st, who, b, a) * a.times for a in b.form.attacks if len(b.lights) >= a.cost), default=0)


def _arrives(st: State, who: int, b: Being) -> int:
    """What ``b`` could take from the enemy in front if it came forward now."""
    stood, b.stood = b.stood, st.turn
    n = _force(st, who, b) + sum(d.n for p in C.traits(st, b).on.get("came", ()) for d in p.does if d.op == "hurt")
    b.stood = stood
    return n


def _stands(st: State, who: int, b: Being) -> float:
    """How well ``b`` would do at the front: what it would take from them, less what they would take from it."""
    foe, mine = st.sides[1 - who], st.active == who
    hits = 0 if mine and b.asleep or st.turn == 1 else _arrives(st, who, b) if b is not st.sides[who].front else _force(st, who, b)
    fells = foe.front is not None and hits >= C.left(st, foe.front)
    does, takes = blow(st, 1 - who, foe.front, hits, 0.95 if mine else 0.4), reach(st, 1 - who, 1)
    return does - blow(st, who, b, takes, (0.3 if fells else 0.7) if mine else 0.9)


def _grow(st: State, side: Side, rng: random.Random) -> Optional[Move]:
    best, found = -1.0, None
    for b in side.beings():
        for f in C.forms(st, b):
            if not C.why_not_grow(st, b, f):
                v = f.health + 3 * f.size + rng.random() * 4
                if v > best:
                    best, found = v, Move("grow", b.id, form=f.id)
    return found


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
        elif op == "heal":
            fine = front.hurt > 0 and (now <= threat < C.health(st, front) or front.hurt > 2 * mine)
        else:
            fine = len(side.deck) > 8 and len(front.lights) > 1 and mine < 4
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
        elif op == "heal":
            fine = sum(b.hurt > 1 for b in side.beings()) > 1
        elif op == "refill":
            fine = len(side.hand) < 4 and len(side.deck) > 4
        else:
            fine = op not in ("draw", "seek") or len(side.deck) > 6
        return Move("play", id) if fine else None
    able = C.aimed(st, who, aim, None)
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
    able = [(C.force(st, who, front, a) * a.times, n) for n, a in enumerate(front.form.attacks) if len(front.lights) >= a.cost]
    if not able:
        return None
    hits, n = max(able)
    attack = front.form.attacks[n]
    if (facing is not None and hits < C.left(st, facing) and C.own(st, facing, "sting") * attack.times >= C.left(st, front)
            and not any(d.op == "drain" for d in attack.does)):
        return None  # it would only sting itself to death
    aims = C.aimed(st, who, attack.aim, front) if attack.aim else []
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

"""Kindling's opponent. It makes up many whole turns, most of them the quick player's (``quick.py``) with a surprise here and
there, plays each on for a few turns in deals of what is hidden, does the same with turns like the best of them, and takes
the one that ends best."""

import random
from dataclasses import dataclass
from typing import Any, Callable, Collection, Optional

from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.kindling.port import SIDE, KindlingGame, move_id, redeal
from src.engine import kindling_core as C
from src.engine.kindling_core import Move, State

LONGEST = 30  # moves of one turn
KEEP = (0.0, 0.15, 0.4)  # how much of the hand a made-up turn holds back
BEST = 3  # the lines that are looked at again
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
    again: int = 0  # turns made up like the best of those
    tidy: int = 0  # deals in which the best turn is looked at again without each of its moves


REGULAR = Effort(turns=12, deals=2, ahead=1, odd=0.05, seconds=1.0, tidy=4)  # it sees the answer and no further
HARD = Effort(turns=120, deals=12, again=60, tidy=12)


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
            best = self.ranked(st, self.effort.seconds)[0][0]
            self._turn, self._line = st.turn, list(self.tidied(st, best) if self.effort.tidy else best)
        return self._line.pop(0)

    def ranked(self, st: State, seconds: float) -> list[tuple[Line, float]]:
        """The turns it thought of with how they fare, best first."""
        by = lambda part: self.clock() + part * seconds if self.clock is not None else None
        ranked = self.weigh(st, self.lines(st), by(0.5))
        if self.effort.again and C.to_move(st)[1] == "main":
            ranked = self.weigh(st, self.like(st, [line for line, _ in ranked[:BEST]]), by(0.4))
        return ranked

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
            keep = self.rng.choice(KEEP) if n else 0.0
            kept = {id for id, _ in st.sides[who].hand if self.rng.random() < keep}
            found.setdefault(self._made_up(world, who, self.effort.odd if n else 0.0, kept))
        return list(found)

    def like(self, st: State, best: list[Line]) -> list[Line]:
        """These lines, and others that begin like one of them and go another way from somewhere on."""
        who, found = C.to_move(st)[0], dict.fromkeys(best)
        for n in range(self.effort.again):
            line, world = best[n % len(best)], st.copy()
            redeal(world, who, self.rng)
            top = _next_card(world, who)
            begun = line[:self.rng.randrange(len(line))]
            for move in begun:
                C.do(world, move)
            other = self.rng.choice(C.moves(world))
            C.do(world, other)
            goes_on = world.turn == st.turn and _next_card(world, who) == top
            found.setdefault((*begun, other, *(self._made_up(world, who, 0.0, ()) if goes_on else ())))
        return list(found)

    def _made_up(self, st: State, who: int, odd: float, kept: Collection[str]) -> Line:
        """A turn as the quick player would have it, without the cards of ``kept`` and with ``odd`` moves in between."""
        turn, top, line = st.turn, _next_card(st, who), []
        while st.winner is None and st.turn == turn and len(line) < LONGEST and C.to_move(st)[0] == who:
            move = None
            if self.rng.random() < odd:
                able = [m for m in C.moves(st) if m.kind not in ("end", "attack")]
                move = self.rng.choice(able) if able else None
            move = move or pick(st, self.rng, kept)
            if move.kind in ("attack", "end") and self.rng.random() < odd:
                move = self.rng.choice([m for m in C.moves(st) if m.kind in ("attack", "end")])
            line.append(move)
            C.do(st, line[-1])
            if _next_card(st, who) != top:
                break
        return tuple(line)

    def weigh(self, st: State, lines: list[Line], until: Optional[float] = None) -> list[tuple[Line, float]]:
        """The lines with how they fare, best first. All meet the same deals; the worse half drops out twice."""
        if len(lines) == 1:
            return [(lines[0], 0.5)]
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


def _next_card(st: State, who: int) -> str:
    """The card a side would draw next. It is another one as soon as a card is drawn, also where one went under the deck."""
    deck = st.sides[who].deck
    return deck[-1][0] if deck else ""
