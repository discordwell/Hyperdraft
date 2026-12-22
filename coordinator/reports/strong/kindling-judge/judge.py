"""What a position of Kindling is worth to a side.

``judge`` says it by rule, for the choices within a turn: candles first, then what has gone into its creatures, then what the
next blow of each side would do. ``chance`` says how likely a side wins, learned from thousands of quick matches:
``features`` names what a position holds, and ``scripts/table/learn.py`` finds the numbers in ``judge.json``."""
from __future__ import annotations

import json
from math import exp
from pathlib import Path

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


# ── Learned ──────────────────────────────────────────────────────────────────
FILE = Path(__file__).with_name("judge.json")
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
