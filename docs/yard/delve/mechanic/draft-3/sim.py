#!/usr/bin/env python3
"""Throwaway simulation of T3 draft-3, "the face". Not game code; nothing imports it.

The rules it plays are docs/yard/delve/mechanic/draft-3.md, sections 2 to 4, at draft numbers.
Two modules, kept apart as the contract asks: `Face` methods (the defining module) and `Noise`
(the risk module). Noise reads the face's public events and writes only its own count and the
chassis's arrivals.

Usage:
  python3 sim.py                 # the full report (20 fights x 4 players, spike arms, choice census)
  python3 sim.py --seeds 5       # a quick pass
  python3 sim.py --example       # the worked example fight, printed turn by turn
"""
from __future__ import annotations

import argparse
import json
import random
import statistics
import sys
import time

ROWS, DEPTH = 3, 4  # r 0 is the floor, 2 the roof; c 0 is the front, beside Wren
HAND, HP0, TURN_CAP = 5, 70, 30
NOISE_START, NOISE_LINE = 3, 8
ORE_WORTH = {1: 3, 2: 4, 3: 5}
MAX_ENEMIES = 4

# ---- enemies: kind -> (hp, pattern). An intent is (verb, n). -------------------------------------
ENEMIES = {
    # Act 1, the Fell
    "wolf": (14, [("over", 4), ("atk", 6)]),
    "risen": (28, [("atk", 9), ("buff", 2), ("atk", 9)]),
    "noonman": (20, [("atk", 7), ("atk", 5)]),
    "ridge": (75, [("atk", 12), ("roof", 6), ("atk", 15)]),
    "captain": (60, [("call", "noonman"), ("atk", 10), ("atk", 10)]),
    "tor": (160, [("atk", 14), ("roof", 8), ("buff", 3), ("atk", 17)]),
    # Act 2, the Salt
    "eel": (34, [("over", 8), ("atk", 9)]),
    "shell": (60, [("atk", 12), ("buff", 2)]),
    "crawler": (40, [("atk", 10), ("atk", 8)]),
    "watchman": (42, [("atk", 11), ("atk", 9)]),
    "serpent": (170, [("over", 14), ("atk", 18), ("buff", 3)]),
    "second": (140, [("call", "watchman"), ("atk", 16), ("atk", 14)]),
    "maren": (320, [("atk", 18), ("call", "watchman"), ("over", 14), ("buff", 3), ("atk", 22)]),
    # Act 3, the Noon Hall
    "household": (60, [("atk", 13), ("atk", 11)]),
    "tender": (64, [("mend", 14), ("atk", 12)]),
    "hungry": (54, [("atk", 14), ("buff", 3)]),
    "first": (260, [("atk", 24), ("buff", 4), ("over", 18)]),
    "steward": (230, [("call", "household"), ("atk", 20), ("atk", 18)]),
    "stowe": (460, [("atk", 24), ("call", "tender"), ("over", 18), ("buff", 4), ("atk", 28)]),
}
ARRIVAL = {1: "wolf", 2: "eel", 3: "household"}
_RNG = random.Random(0)  # the random player's targets; reseeded each fight  # what noise and a breached hollow bring, by act

# ---- the twenty fights: (name, act, kind, enemies) ------------------------------------------------
FIGHTS = [
    ("stones-get-up", 1, "hall", ["risen", "risen"]),
    ("wolves-at-the-fold", 1, "hall", ["wolf", "wolf", "wolf"]),
    ("noonmen-at-the-mill", 1, "hall", ["noonman", "noonman"]),
    ("rime-in-the-vein", 1, "hall", ["risen", "wolf"]),
    ("the-old-level", 1, "hall", ["wolf", "noonman", "wolf"]),
    ("the-throat", 1, "hall", ["risen", "noonman", "risen"]),
    ("the-ridge-stone", 1, "elite", ["ridge"]),
    ("the-great-tor", 1, "boss", ["tor"]),
    ("salt-eels", 2, "hall", ["eel", "eel"]),
    ("the-shell", 2, "hall", ["shell", "eel"]),
    ("the-worn-road", 2, "hall", ["crawler", "crawler", "eel"]),
    ("the-stair-watch", 2, "hall", ["watchman", "watchman"]),
    ("the-salt-serpent", 2, "elite", ["serpent"]),
    ("maren", 2, "boss", ["maren"]),
    ("the-cage-tenders", 3, "hall", ["tender", "household"]),
    ("the-heat-hungry", 3, "hall", ["hungry", "hungry"]),
    ("the-dew-room", 3, "hall", ["household", "household", "hungry"]),
    ("the-first-thing", 3, "elite", ["first"]),
    ("stowes-steward", 3, "elite", ["steward"]),
    ("aldous-stowe", 3, "boss", ["stowe"]),
]

# ---- cards: (shape, tier, rider). The hand only cuts; a rider changes what is made this turn, or Stays.
def C(shape, tier=0, rider=""):
    return (shape, tier, rider)

DECKS = {
    1: [C("pick")] * 5 + [C("wedge")] * 2 + [C("bar"), C("chisel"), C("pick", 0, "trowel"), C("pick", 0, "blade")],
    2: [C("pick", 1)] * 4 + [C("wedge", 1)] * 2 + [C("bar", 1), C("chisel", 1), C("pick", 0, "trowel"),
        C("pick", 0, "blade"), C("pick", 0, "hone"), C("wedge"), C("bar")],
    3: [C("pick", 2)] * 3 + [C("wedge", 2)] * 2 + [C("bar", 2), C("chisel", 2), C("pick", 1, "trowel"),
        C("pick", 1, "blade"), C("pick", 1, "blade"), C("pick", 1, "hone"), C("bar", 1), C("pick", 3)],
}
SPIKES = {"edge": C("pick", 0, "strop"), "bite": C("pick", 0, "drift"), "wall": C("pick", 0, "rampart")}


# ---- the face's columns, laid from the fight's seed. Deeper and later columns are riper. --------------
def lay_column(rng: random.Random, act: int, ripe: int) -> list:
    col = []
    for r in range(ROWS):
        w = {"S": 5.0, "L": 0.8 + 1.4 * r, "O": 0.45 + 0.12 * ripe, "G": 0.3 + 0.06 * ripe, "H": 0.3 if ripe >= 2 else 0.0}
        kinds, weights = zip(*w.items())
        k = rng.choices(kinds, weights)[0]
        if k == "O":
            col.append(("O", ORE_WORTH[act] + ripe // 4, False))
        elif k == "G":
            col.append(("G", 2, False))
        elif k == "H":
            col.append(("H", 0, False))
        else:
            col.append((k, 1, False))
    return col


def lay_face(seed: int, act: int):
    rng = random.Random(seed * 7919 + act)
    cols = [lay_column(rng, act, c) for c in range(DEPTH)]
    # The seam: three ore blocks in a run from column 2 into the first column to come, the fight's optional objective.
    r = rng.randrange(ROWS)
    for c in (2, 3):
        cols[c][r] = ("O", ORE_WORTH[act], True)
    coming = [lay_column(rng, act, DEPTH + i) for i in range(250)]
    coming[0][r] = ("O", ORE_WORTH[act], True)
    face = [cols[c][r] for c in range(DEPTH) for r in range(ROWS)]
    return face, coming


def idx(c, r):
    return c * ROWS + r


def worth_of(b):
    if b is None:
        return 0
    return {"S": 1, "L": 1, "G": 2, "O": b[1], "H": 0}[b[0]]


class Enemy:
    __slots__ = ("kind", "hp", "max", "i", "str", "asleep", "lit", "just_in")

    def __init__(self, kind, i=0, just_in=False):
        self.kind, self.hp = kind, ENEMIES[kind][0]
        self.max, self.i, self.str, self.asleep, self.lit, self.just_in = self.hp, i, 0, 0, False, just_in

    def copy(self):
        e = Enemy.__new__(Enemy)
        e.kind, e.hp, e.max, e.i, e.str, e.asleep, e.lit, e.just_in = (
            self.kind, self.hp, self.max, self.i, self.str, self.asleep, self.lit, self.just_in)
        return e

    def intent(self):
        p = ENEMIES[self.kind][1]
        return p[self.i % len(p)]

    def threat(self):
        v, n = self.intent()
        if v in ("atk", "over"):
            d = n + self.str
            return round(d * 0.7) if self.lit else d
        return 0

    def avg_hit(self):
        p = ENEMIES[self.kind][1]
        hits = [n for v, n in p if v in ("atk", "over")]
        return (sum(hits) / len(p) if hits else 0) + self.str


class St:
    """A fight's state. Face fields belong to the defining module; `noise` is the risk module's object."""

    __slots__ = ("act", "face", "coming", "adv", "heap", "wall", "edge", "props", "light", "hand", "draw",
                 "disc", "stays", "en", "hp", "turn", "ev", "pend", "riders", "seam_cut", "packed",
                 "rng", "noise", "log", "whet_next", "seam_packed", "line")

    def copy(self):
        s = St.__new__(St)
        s.act, s.face, s.coming, s.adv = self.act, self.face[:], self.coming, self.adv
        s.heap, s.wall, s.edge, s.props, s.light = self.heap[:], self.wall, self.edge, self.props[:], self.light
        s.hand, s.draw, s.disc, s.stays = self.hand[:], self.draw, self.disc, self.stays
        s.en = [e.copy() for e in self.en]
        s.hp, s.turn, s.ev, s.pend = self.hp, self.turn, self.ev[:], self.pend[:]
        s.riders, s.seam_cut, s.packed = dict(self.riders), self.seam_cut, self.packed
        s.whet_next, s.seam_packed = self.whet_next, self.seam_packed
        s.line = self.line[:]
        s.rng, s.noise, s.log = None, self.noise, self.log  # read-only on a copy
        return s


# ---- the defining module: exposure, cuts, falls, breaches, the advance -----------------------------------
def exposed(face, c, r):
    b = face[idx(c, r)]
    if b is None or b[0] == "H":
        return False
    if c == 0:
        return True
    for cc, rr in ((c - 1, r), (c + 1, r), (c, r - 1), (c, r + 1)):
        if 0 <= cc < DEPTH and 0 <= rr < ROWS and face[idx(cc, rr)] is None:
            return True
    return False


def open_beside(face, c, r):
    if c == 0:
        return True
    for cc, rr in ((c - 1, r), (c + 1, r), (c, r - 1), (c, r + 1)):
        if 0 <= cc < DEPTH and 0 <= rr < ROWS and face[idx(cc, rr)] is None:
            return True
    return False


def take(s: St, c, r, copies=1):
    b = s.face[idx(c, r)]
    s.face[idx(c, r)] = None
    s.heap.append(b)
    for _ in range(copies - 1):
        s.heap.append((b[0], b[1], False))  # a second copy is ore like any other, not a seam block
    if b[0] == "O":
        s.ev.append(("ring",))
        if b[2]:
            s.ev.append(("ring",))  # a seam block rings twice as loud
    if b[2]:
        s.seam_cut += 1


def settle(s: St):
    """Falls, then breaches, then the advance, until nothing moves. In a stated order: columns front to back, rows up."""
    moved = True
    while moved:
        moved = False
        for c in range(DEPTH):
            for r in range(1, ROWS):
                b = s.face[idx(c, r)]
                if b is not None and b[0] == "L" and s.face[idx(c, r - 1)] is None:
                    s.face[idx(c, r)] = None
                    s.heap.append(b)
                    s.ev.append(("fall", s.props[c] > 0))
                    moved = True
        for c in range(DEPTH):
            for r in range(ROWS):
                b = s.face[idx(c, r)]
                if b is not None and b[0] == "H" and open_beside(s.face, c, r):
                    s.face[idx(c, r)] = None
                    s.ev.append(("breach",))
                    s.pend.append(ARRIVAL[s.act])  # a sleeper in the stone wakes; it comes in at the next turn's start
                    moved = True
        if all(s.face[idx(0, r)] is None for r in range(ROWS)):
            s.face = s.face[ROWS:] + list(s.coming[s.adv])
            s.props = s.props[1:] + [0]
            s.adv += 1
            moved = True


def targets(s: St, card):
    shape = card[0]
    out = []
    for c in range(DEPTH):
        for r in range(ROWS):
            if not exposed(s.face, c, r):
                continue
            if shape == "chisel" and s.face[idx(c, r)][0] == "L":
                continue
            out.append((c, r))
    return out


def cut(s: St, hi: int, cell):
    """Play hand card hi on an exposed cell. Every card cuts; riders and Stays come after the cut."""
    card = s.hand.pop(hi)
    shape, tier, rider = card
    c, r = cell
    h0, ev0, adv0 = len(s.heap), len(s.ev), s.adv
    double = 2 if tier >= 3 else 1  # roots-metal: everything it takes comes loose twice over
    if shape in ("pick", "wedge"):
        bite = (1 if shape == "pick" else 2) + min(tier, 2)
        for k in range(bite):
            cc = c + k
            if cc >= DEPTH:
                break
            b = s.face[idx(cc, r)]
            if b is None or b[0] == "H":
                break
            take(s, cc, r, double)
    elif shape == "bar":
        take(s, c, r, double)
        for rr in range(r + 1, ROWS):  # the bar levers the column: everything above comes down, hard or loose
            b = s.face[idx(c, rr)]
            if b is None:
                break
            if b[0] == "H":
                break
            s.face[idx(c, rr)] = None
            s.heap.append(b)
            if b[2]:
                s.seam_cut += 1
            s.ev.append(("fall", s.props[c] > 0))
        for k in range(1, 1 + min(tier, 2)):
            cc = c + k
            if cc < DEPTH and s.face[idx(cc, r)] is not None and s.face[idx(cc, r)][0] != "H":
                take(s, cc, r, double)
    elif shape == "chisel":
        take(s, c, r, 2 + min(tier, 2))
    settle(s)
    got = "".join(sorted(b[0] if b[0] != "O" else str(b[1]) for b in s.heap[h0:]))
    adv = s.adv - adv0
    s.line.append(f"{label(card)}@c{c}r{r}:{got or '-'}" + ("(breach)" if any(e[0] == "breach" for e in s.ev[ev0:]) else "")
                  + (f"(face +{adv})" if adv else "") + " => " + face_str(s.face))
    if rider in ("trowel", "blade", "hone"):
        s.riders[rider] = s.riders.get(rider, 0) + 1
    elif rider in ("strop", "drift", "rampart"):
        s.stays = s.stays + ((rider, [0]),)
        return
    s.disc = s.disc + (card,)


def face_str(face):
    def cell(b):
        return "." if b is None else (b[0] if b[0] != "O" else str(b[1])) + ("*" if b[2] else "")
    return " / ".join(" ".join(cell(face[idx(c, r)]) for c in range(DEPTH)) for r in range(ROWS - 1, -1, -1))


def label(card):
    return card[0] + (str(card[1]) if card[1] else "") + ("+" + card[2] if card[2] else "")


def stays_fire(s: St):
    for name, stood in s.stays:
        stood[0] += 1
        if name == "strop":
            s.edge += 1
        elif name == "rampart":
            s.wall += 2 * stood[0]
        elif name == "drift":
            for _ in range(stood[0]):
                cells = [(c, r) for c in range(DEPTH - 1, -1, -1) for r in range(ROWS) if exposed(s.face, c, r)]
                if not cells:
                    break
                c, r = cells[0]
                take(s, c, r)
                settle(s)


# ---- makes: one allocation of the heap, at draft numbers --------------------------------------------------
def heap_counts(heap):
    nS = sum(1 for b in heap if b[0] == "S")
    nL = sum(1 for b in heap if b[0] == "L")
    nG = sum(1 for b in heap if b[0] == "G")
    ores = sorted(((b[1], b[2]) for b in heap if b[0] == "O"), key=lambda o: (not o[1], -o[0]))
    return nS, nL, nG, ores


def forecast(s: St, en, wall, sleep_i=None):
    """The enemy turn on copies: what lands past the wall, and the wall left. Arrivals just in do not act."""
    hp_lost, w = 0, wall
    for k, e in enumerate(en):
        if e.hp <= 0 or e.just_in or e.asleep or k == sleep_i:
            continue
        v, n = e.intent()
        if v in ("atk", "over", "roof"):
            d = n + e.str
            if e.lit:
                d = round(d * 0.7)
            if v == "atk":
                a = min(w, d)
                w -= a
                d -= a
            hp_lost += d
    return hp_lost, w


def strike(en, pool, order="kill"):
    """Spend a pool of strike damage: kill what it can, biggest threat first, then hit the biggest threat."""
    dealt, kills = 0, []
    live = [e for e in en if e.hp > 0]
    while pool > 0 and live:
        killable = [e for e in live if e.hp <= pool]
        if killable and order == "kill":
            t = max(killable, key=lambda e: (e.threat() + e.avg_hit(), e.hp))
        elif order == "random":
            t = _RNG.choice(live)
        else:
            t = max(live, key=lambda e: (e.threat() + e.avg_hit(), -e.hp))
        d = min(pool, t.hp)
        t.hp -= d
        pool -= d
        dealt += d
        if t.hp <= 0:
            kills.append(t)
            live.remove(t)
        elif order != "random":
            break
    return dealt, kills


W = dict(hp=1.6, dmg=1.0, kill=2.0, wall=0.55, edge=1.0, face=0.35, seam=8.0, pack=0.6, noise=0.9, light=4.0, prop=0.5)


def turns_left(s: St, en):
    hp = sum(e.hp for e in en if e.hp > 0)
    per = max(8.0, 1.3 * (s.log["dmg"][-1] if s.log and s.log["dmg"] else 10.0))
    return max(1.0, min(6.0, hp / per))


def face_potential(face):
    v = 0.0
    for c in range(DEPTH):
        for r in range(ROWS):
            b = face[idx(c, r)]
            if b is None:
                continue
            if b[0] == "H":
                v -= 2.0 if open_beside_after_one(face, c, r) else 0.0
            elif exposed(face, c, r):
                v += worth_of(b)
            else:
                v += 0.45 * worth_of(b)
    return v


def open_beside_after_one(face, c, r):
    for cc, rr in ((c - 1, r), (c + 1, r), (c, r - 1), (c, r + 1)):
        if 0 <= cc < DEPTH and 0 <= rr < ROWS and face[idx(cc, rr)] is not None and exposed(face, cc, rr):
            return True
    return c <= 1


def allocations(s: St, packing=True):
    """Every allocation the planner weighs: whetstones, a prop, lights, packing, wall to cover or all, strike the rest."""
    nS, nL, nG, ores = heap_counts(s.heap)
    whet_cost = 1 if s.riders.get("hone") else 2
    lay = 3 + s.riders.get("trowel", 0)
    out = []
    for k in range(0, min(3, nS // whet_cost) + 1):
        for p in range(0, min(1, nS - k * whet_cost) + 1):
            for g in range(0, min(nG, 2) + 1):
                seam_n = sum(1 for o in ores if o[1])
                for pk in (sorted({0, seam_n, len(ores)}) if packing and ores else (0,)):
                    restS = nS - k * whet_cost - p
                    for wmode in ("none", "cover", "all"):
                        out.append((k, p, g, pk, wmode, restS, lay))
    return out


def apply_alloc(s: St, a, en, est_turns, order="kill"):
    """Apply one allocation to copies; return (value, damage dealt, wall after, details)."""
    k, p, g, pk, wmode, restS, lay = a
    nS, nL, nG, ores = heap_counts(s.heap)
    edge = s.edge + s.riders.get("blade", 0)  # a whetstone set down now sets the edge from the next turn on
    restO = [o[0] for o in ores[pk:]]
    seam_pk = sum(1 for o in ores[:pk] if o[1])
    restG = nG - g
    # Wall: stone first (it lays 2), then loose.
    wall_add, useS, useL = 0, 0, 0
    if wmode != "none":
        need = 10 ** 6
        if wmode == "cover":
            hp_lost0, _ = forecast(s, en, s.wall)
            need = hp_lost0
        while need > 0 and useS < restS:
            useS += 1
            wall_add += lay
            need -= lay
        while need > 0 and useL < nL:
            useL += 1
            wall_add += 2
            need -= 2
    n_struck = (restS - useS) + (nL - useL) + restG + len(restO)
    pool_worth = (restS - useS) * 1 + (nL - useL) * 1 + restG * 2 + sum(restO)
    pool = pool_worth + n_struck * edge
    # Lights, by act: 1 stands and turns back an arrival; 2 puts the biggest threat to sleep; 3 shows its moves.
    sleep_i = None
    lit_i = None
    if g and s.act == 2:
        live = [i for i, e in enumerate(en) if e.hp > 0 and not e.just_in]
        if live:
            sleep_i = max(live, key=lambda i: en[i].threat())
    if g and s.act == 3:
        live = [i for i, e in enumerate(en) if e.hp > 0]
        if live:
            lit_i = max(live, key=lambda i: en[i].avg_hit())
    en2 = [e.copy() for e in en]
    if lit_i is not None:
        en2[lit_i].lit = True
    dealt, kills = strike(en2, pool, order)
    wall = s.wall + wall_add
    hp_lost, wall_after = forecast(s, en2, wall, sleep_i)
    kill_v = sum(e.avg_hit() for e in kills) * W["hp"] * min(2.0, est_turns)
    ramparts = sum(1 for n_, _ in s.stays if n_ == "rampart")
    w_wall = W["wall"] + 0.5 * ramparts * sum(1 for e in en2 if e.hp > 0)
    v = (W["dmg"] * dealt + kill_v - W["hp"] * hp_lost + w_wall * min(wall_after, 40 + 40 * ramparts)
         + W["edge"] * k * max(0.0, est_turns - 1.0) * max(4.0, n_struck + 2) * 0.6
         + W["prop"] * p + W["pack"] * (pk - seam_pk) * 3 + W["seam"] * seam_pk)
    if s.act == 1 and g:
        # A light that stands turns back the next arrival: worth what that arrival would cost to kill and take.
        coming = list(s.pend) + (list(s.noise.told) if s.noise else [])
        held = 0.0
        for kind in coming[:g]:
            held += ENEMIES[kind][0] * W["dmg"] + 2.0 * W["hp"] * sum(n for v_, n in ENEMIES[kind][1] if v_ in ("atk", "over")) / len(ENEMIES[kind][1])
        v += held + W["light"] * 0.35 * max(0, g - len(coming))
    return v, dealt, wall_after, (k, p, g, pk, useS, useL, edge, sleep_i, lit_i, kills, pool, seam_pk)


def best_alloc(s: St, packing=True):
    est = turns_left(s, s.en)
    best = None
    for a in allocations(s, packing):
        v, *_ = apply_alloc(s, a, s.en, est)
        if best is None or v > best[0]:
            best = (v, a)
    return best


def commit_alloc(s: St, a, order="kill"):
    """Make for real: the chosen allocation lands on the fight."""
    k, p, g, pk, wmode, restS, lay = a
    est = turns_left(s, s.en)
    v, dealt, wall_after, det = apply_alloc(s, a, s.en, est, order)
    k, p, g, pk, useS, useL, edge, sleep_i, lit_i, kills, made, seam_pk = det
    nS, nL, nG, ores = heap_counts(s.heap)
    s.whet_next += k
    s.seam_packed += seam_pk
    if s.log is not None:
        s.log["whets"] += k
    if p:
        live_cols = [c for c in range(DEPTH)]
        s.props[min(live_cols, key=lambda c: s.props[c])] += 1
    if g:
        if s.act == 1:
            s.light += g
        elif s.act == 2 and sleep_i is not None:
            s.en[sleep_i].asleep = 1
        elif s.act == 3 and lit_i is not None:
            s.en[lit_i].lit = True
    s.packed += pk
    s.wall += useS * lay + useL * 2
    if s.log is not None:
        s.log["alloc"] = {"whetstones": k, "prop": p, "lights": g, "packed": pk, "wall_laid": useS * lay + useL * 2,
                          "struck_for": made if False else None}
        m = s.log["makes"]
        m["turns"] += 1
        m["whet"] += 1 if k else 0
        m["wall"] += 1 if (useS or useL) else 0
        m["light"] += 1 if g else 0
        m["prop"] += 1 if p else 0
        m["pack"] += 1 if pk else 0
        m["strike"] += 1 if (restS - useS) + (nL - useL) + (nG - g) + len(ores[pk:]) > 0 else 0
    n_struck = (restS - useS) + (nL - useL) + (nG - g) + len(ores[pk:])
    pool_worth = (restS - useS) + (nL - useL) + (nG - g) * 2 + sum(o[0] for o in ores[pk:])
    made = pool_worth + n_struck * edge
    # The turn's power: what the heap would strike for if all of it were struck (the engine, not the allocation).
    power = nS + nL + 2 * nG + sum(o[0] for o in ores) + (nS + nL + nG + len(ores)) * edge
    dealt, _ = strike(s.en, made, order)
    s.heap = []
    if s.log is not None:
        s.log["alloc"]["struck_for"] = made
        s.log["made"].append(made)
        s.log["power"].append(power)
    return dealt


# ---- the risk module: noise. It reads the face's public events; it writes its count and the chassis's arrivals.
class Noise:
    def __init__(self, start=NOISE_START, line=NOISE_LINE):
        self.n, self.line, self.next, self.told, self.billed = start, line, line, [], 0

    def turn_end(self, events, act):
        for e in events:
            if e[0] == "fall" and not e[1]:
                self.n += 1
            elif e[0] == "ring":
                self.n += 1
            elif e[0] == "breach":
                self.n += 2
        while self.n >= self.next:
            self.told.append(ARRIVAL[act])  # the tell shows now; it comes at the next turn's start
            self.next += self.line

    def turn_start(self, chassis_arrive):
        for kind in self.told:
            chassis_arrive(kind)
            self.billed += 1
        self.told = []


def arrive(s: St, kind):
    """The chassis's arrival. A standing light in Act 1 turns one back (the defining module's light, spent)."""
    if s.act == 1 and s.light > 0:
        s.light -= 1
        s.log["turned_back"] += 1
        return
    if sum(1 for e in s.en if e.hp > 0) < MAX_ENEMIES:
        s.en.append(Enemy(kind, 0, just_in=True))


# ---- players ----------------------------------------------------------------------------------------------
class Random_:
    name = "random"

    def turn(self, s: St, rng):
        while s.hand:
            hi = rng.randrange(len(s.hand))
            t = targets(s, s.hand[hi])
            if not t:
                s.disc = s.disc + (s.hand.pop(hi),)
                continue
            cut(s, hi, rng.choice(t))
        al = allocations(s)
        return commit_alloc(s, rng.choice(al), "random"), None


def quick(s: St):
    nS, nL, nG, ores = heap_counts(s.heap)
    heap_v = nS + nL + 2 * nG + sum(o[0] for o in ores)
    noise = sum(1 for e in s.ev if (e[0] == "fall" and not e[1]) or e[0] == "ring") + 2 * sum(1 for e in s.ev if e[0] == "breach")
    return heap_v + W["face"] * face_potential(s.face) - W["noise"] * noise


class Greedy:
    """Each card on the cell that brings the most worth loose now; makes: wall what is shown coming, strike the rest.
    It builds nothing that pays only later (no whetstone, prop or pack); a light only where it pays this turn."""
    name = "greedy"

    def turn(self, s: St, rng):
        while s.hand:
            card = s.hand[0]
            t = targets(s, card)
            if not t:
                s.disc = s.disc + (s.hand.pop(0),)
                continue
            best, bv = None, None
            for cell in t:
                x = s.copy()
                before = sum(worth_of(b) for b in x.heap)
                cut(x, 0, cell)
                gain = sum(worth_of(b) for b in x.heap) - before - 2 * sum(1 for e in x.ev[len(s.ev):] if e[0] == "breach")
                if bv is None or gain > bv or (gain == bv and rng.random() < 0.5):
                    best, bv = cell, gain
            cut(s, 0, best)
        nS, nL, nG, ores = heap_counts(s.heap)
        g = 0
        if nG:
            if s.act == 1 and (s.pend or s.noise.told):
                g = 1
            elif s.act in (2, 3):
                g = 1
        restS = nS
        return commit_alloc(s, (0, 0, g, 0, "cover", restS, 3 + s.riders.get("trowel", 0)), "kill"), None


class OnePly:
    """Each card in hand order on the cell with the best quick value (worth loose, the face left, noise); makes weighed
    in full against the enemy turn. Lookahead of one cut."""
    name = "one-ply"

    def turn(self, s: St, rng):
        while s.hand:
            t = targets(s, s.hand[0])
            if not t:
                s.disc = s.disc + (s.hand.pop(0),)
                continue
            best, bv = None, None
            for cell in t:
                x = s.copy()
                cut(x, 0, cell)
                v = quick(x)
                if bv is None or v > bv:
                    best, bv = cell, v
            cut(s, 0, best)
        v, a = best_alloc(s)
        return commit_alloc(s, a), None


def greedy_first(s: St, rng):
    """The greedy player's first cut from this state: its first card on the cell that brings the most worth loose."""
    if not s.hand:
        return None
    t = targets(s, s.hand[0])
    best, bv = None, None
    for cell in t:
        x = s.copy()
        before = sum(worth_of(b) for b in x.heap)
        cut(x, 0, cell)
        gain = sum(worth_of(b) for b in x.heap) - before - 2 * sum(1 for e in x.ev[len(s.ev):] if e[0] == "breach")
        if bv is None or gain > bv:
            best, bv = cell, gain
    return None if best is None else (s.hand[0], best)


def key_of(s: St):
    return (tuple(s.face), tuple(sorted((b[0], b[1]) for b in s.heap)), tuple(sorted(s.hand)), s.adv,
            tuple(sorted(s.riders.items())), len(s.stays), tuple(s.props))


class Search:
    """Beam search over the whole turn: every order of the hand's cards, every exposed cell, stopping anywhere;
    each line ends in the best allocation weighed against the enemy turn and the face left behind."""
    name = "search"

    def __init__(self, beam=10):
        self.beam = beam

    def turn(self, s: St, rng):
        frontier = [(quick(s), s, None)]
        finals = []
        seen = set()
        g_first = greedy_first(s, rng)
        for depth in range(len(s.hand)):
            kids = []
            for qv, x, first in frontier:
                finals.append((x, first))
                for hi in range(len(x.hand)):
                    if hi > 0 and x.hand[hi] == x.hand[hi - 1]:
                        continue
                    for cell in targets(x, x.hand[hi]):
                        y = x.copy()
                        cut(y, hi, cell)
                        k = key_of(y)
                        if k in seen:
                            continue
                        seen.add(k)
                        kids.append((quick(y), y, first if first is not None else (x.hand[hi], cell)))
            if not kids:
                break
            kids.sort(key=lambda z: -z[0])
            frontier = kids[: self.beam]
        finals.extend((x, f) for _, x, f in frontier)
        best, by_first = None, {}
        for x, first in finals:
            if x.hand and any(targets(x, c) for c in x.hand):
                # Unplayed cards are discarded; a line may stop early only when it chose to.
                pass
            v, a = best_alloc(x)
            v += W["face"] * face_potential(x.face)
            noise = sum(1 for e in x.ev if (e[0] == "fall" and not e[1]) or e[0] == "ring") + 2 * sum(1 for e in x.ev if e[0] == "breach")
            v -= W["noise"] * noise
            if best is None or v > best[0]:
                best = (v, x, a, first)
            if first is not None:
                by_first[first] = max(by_first.get(first, -1e9), v)
        v, x, a, first = best
        # Replay the chosen line on the real state: copy back the face-module fields.
        for f in ("face", "adv", "heap", "wall", "edge", "props", "light", "hand", "ev", "pend", "riders", "seam_cut", "packed",
                  "whet_next", "seam_packed", "line"):
            setattr(s, f, getattr(x, f))
        s.stays = tuple((n, c) for n, c in x.stays)
        # cards played in the line go to the discard
        played = list(x.disc[len(s.disc):]) if len(x.disc) >= len(s.disc) else []
        s.disc = x.disc
        s.en = x.en
        dealt = commit_alloc(s, a)
        s.disc = s.disc + tuple(s.hand)
        s.hand = []
        vals = sorted(by_first.values(), reverse=True)
        info = {"firsts": len(by_first), "gap": (vals[0] - vals[1]) / max(1.0, abs(vals[0])) if len(vals) > 1 else None,
                "agree_greedy": g_first is not None and first is not None and g_first == first}
        return dealt, info


# ---- the chassis loop ---------------------------------------------------------------------------------
def draw_n(s: St, n, rng):
    hand = list(s.hand)
    draw, disc = list(s.draw), list(s.disc)
    for _ in range(n):
        if not draw:
            if not disc:
                break
            draw = disc
            disc = []
            rng.shuffle(draw)
        hand.append(draw.pop())
    s.hand, s.draw, s.disc = sorted(hand), tuple(draw), tuple(disc)


def play_fight(fight, player, seed, deck=None, trace=None, extra=None):
    name, act, kind, kinds = fight
    s = St.__new__(St)
    s.act = act
    s.face, s.coming = lay_face(seed + 1000 * FIGHTS.index(fight), act)
    s.adv, s.heap, s.wall, s.edge, s.props, s.light = 0, [], 0, 1, [0] * DEPTH, 0
    rng_deck = random.Random(seed * 31 + 7)
    d = list(deck if deck is not None else DECKS[act]) + (list(extra) if extra else [])
    rng_deck.shuffle(d)
    s.hand, s.draw, s.disc, s.stays = [], tuple(d), (), ()
    rng_en = random.Random(seed * 17 + 3)
    s.en = [Enemy(k, rng_en.randrange(len(ENEMIES[k][1]))) for k in kinds]
    s.hp, s.turn, s.ev, s.pend, s.riders, s.seam_cut, s.packed = HP0, 0, [], [], {}, 0, 0
    s.whet_next, s.seam_packed, s.line = 0, 0, []
    s.noise = Noise()
    s.log = {"dmg": [], "made": [], "power": [], "infos": [],
             "makes": {"turns": 0, "whet": 0, "wall": 0, "light": 0, "prop": 0, "pack": 0, "strike": 0}, "turned_back": 0, "falls": 0, "breaches": 0, "whets": 0, "lights": 0, "props": 0}
    rng_play = random.Random(seed * 13 + 5)
    _RNG.seed(seed * 101 + 9)
    seam_total = sum(1 for b in s.face if b is not None and b[2]) + sum(1 for b in s.coming[0] if b[2])
    while True:
        s.turn += 1
        # turn start: the risk module bills; sleepers breached last turn come in; Stays fire; draw.
        s.noise.turn_start(lambda k: arrive(s, k))
        for k in s.pend:
            arrive(s, k)
        s.pend = []
        s.edge += s.whet_next  # whetstones set down last turn take their edge now
        s.whet_next = 0
        stays_fire(s)
        draw_n(s, HAND, rng_deck)
        edge0, props0, light0 = s.edge, sum(s.props), s.light
        before_en = sum(e.hp for e in s.en if e.hp > 0)
        if trace is not None:
            trace.append(snapshot(s, "start"))
        s.line = []
        dealt, info = player.turn(s, rng_play)
        s.log["props"] += sum(s.props) - props0
        s.riders = {}
        s.heap = []
        s.log["falls"] += sum(1 for e in s.ev if e[0] == "fall")
        s.log["breaches"] += sum(1 for e in s.ev if e[0] == "breach")
        s.noise.turn_end(s.ev, act)
        s.ev = []
        s.en = [e for e in s.en if e.hp > 0]
        # thorns of a Rampart land as the player's damage this turn
        thorns = 0
        if not s.en:
            s.log["dmg"].append(dealt)
            if trace is not None:
                trace.append(snapshot(s, "end", dealt=dealt, info=info))
            return result(s, True, seam_total)
        # enemies act
        for e in s.en:
            if e.just_in:
                continue
            if e.asleep:
                e.asleep -= 1
                continue
            v, n = e.intent()
            e.i += 1
            if v in ("atk", "over", "roof"):
                dmg = n + e.str
                if e.lit:
                    dmg = round(dmg * 0.7)
                if v == "atk":
                    a = min(s.wall, dmg)
                    s.wall -= a
                    dmg -= a
                s.hp -= dmg
                if v == "roof":  # the roof comes in: the front two columns' open cells fill with loose stone
                    for c in (0, 1):
                        for r in range(ROWS):
                            if s.face[idx(c, r)] is None:
                                s.face[idx(c, r)] = ("L", 1, False)
            elif v == "buff":
                e.str += n
            elif v == "mend":
                tgt = max(s.en, key=lambda x: x.max)
                tgt.hp = min(tgt.max, tgt.hp + n)
            elif v == "call":
                if len(s.en) < MAX_ENEMIES:
                    s.pend.append(n)
        for name_, stood in s.stays:
            if name_ == "rampart":
                for e in s.en:
                    t = s.wall // 2
                    e.hp -= t
                    thorns += t
        for e in s.en:
            e.just_in = False
        s.en = [e for e in s.en if e.hp > 0]
        s.log["dmg"].append(dealt + thorns)
        if s.log["made"]:
            s.log["made"][-1] += thorns
            s.log["power"][-1] += thorns
        s.log["infos"].append(info)
        if trace is not None:
            trace.append(snapshot(s, "end", dealt=dealt + thorns, info=info))
        if not s.en and not s.pend:
            return result(s, True, seam_total)
        if s.hp <= 0 or s.turn >= TURN_CAP:
            return result(s, False, seam_total)


def result(s, won, seam_total):
    return {"won": won, "turns": s.turn, "hp_lost": HP0 - max(0, s.hp), "dmg": s.log["dmg"], "made": s.log["made"], "power": s.log["power"],
            "infos": s.log["infos"], "makes": s.log["makes"],
            "arrivals": s.noise.billed, "turned_back": s.log["turned_back"], "falls": s.log["falls"],
            "breaches": s.log["breaches"], "whets": s.log["whets"], "props": s.log["props"], "packed": s.packed,
            "seam": s.seam_packed >= seam_total, "seam_cut": s.seam_cut >= seam_total, "adv": s.adv}


def snapshot(s, when, dealt=None, info=None):
    def cell(b):
        if b is None:
            return "."
        ch = b[0] if b[0] != "O" else str(b[1])
        return ch + ("*" if b[2] else "")
    rows = []
    for r in range(ROWS - 1, -1, -1):
        rows.append(" ".join(cell(s.face[idx(c, r)]).ljust(2) for c in range(DEPTH)))
    return {"when": when, "turn": s.turn, "hp": s.hp, "wall": s.wall, "edge": s.edge, "light": s.light,
            "props": list(s.props), "face": rows, "hand": [h[0] + (str(h[1]) if h[1] else "") + ("+" + h[2] if h[2] else "") for h in s.hand],
            "enemies": [(e.kind, e.hp, e.intent(), e.str, "just in" if e.just_in else "") for e in s.en],
            "dealt": dealt, "told": list(s.noise.told) + list(s.pend),
            "line": list(s.line) if when == "end" else None, "made": dict(s.log.get("alloc", {})) if when == "end" else None,
            "noise": s.noise.n}


# ---- measures ---------------------------------------------------------------------------------------------
def growth(dmg):
    n = len(dmg)
    if n < 3:
        return None
    k = max(1, n // 3)
    first, last = sum(dmg[:k]) / k, sum(dmg[-k:]) / k
    return last / max(1.0, first)


def act_median_hp(act):
    hps = []
    for name, a, kind, kinds in FIGHTS:
        if a == act:
            hps.extend(ENEMIES[k][0] for k in kinds)
    return statistics.median(hps)


def run_all(seeds, players, fights=FIGHTS, extra=None, deck_for=None, quiet=False):
    out = {p.name: [] for p in players}
    for f in fights:
        for seed in seeds:
            for p in players:
                deck = deck_for(f) if deck_for else None
                r = play_fight(f, p, seed, deck=deck, extra=extra)
                r["fight"], r["act"], r["kind"] = f[0], f[1], f[2]
                out[p.name].append(r)
        if not quiet:
            print(f"  {f[0]:<22} " + "  ".join(
                f"{p.name} {sum(r['won'] for r in out[p.name] if r['fight'] == f[0])}/{len(seeds)}" for p in players),
                file=sys.stderr)
    return out


def summarize(rs):
    won = [r for r in rs if r["won"]]
    ge = [growth(r["power"]) for r in rs if r["kind"] in ("elite", "boss") and growth(r["power"]) is not None]
    gm = [growth(r["made"]) for r in rs if r["kind"] in ("elite", "boss") and growth(r["made"]) is not None]
    gd = [growth(r["dmg"]) for r in rs if r["kind"] in ("elite", "boss") and growth(r["dmg"]) is not None]
    big = [max(r["power"]) / act_median_hp(r["act"]) for r in rs if r["power"]]
    bigd = [max(r["dmg"]) / act_median_hp(r["act"]) for r in rs if r["dmg"]]
    return {
        "fights": len(rs),
        "win_rate": round(len(won) / len(rs), 3),
        "turns_median_won": statistics.median([r["turns"] for r in won]) if won else None,
        "hp_lost_median": statistics.median([r["hp_lost"] for r in rs]),
        "growth_median_elite_boss": round(statistics.median(ge), 2) if ge else None,
        "growth_made_median_elite_boss": round(statistics.median(gm), 2) if gm else None,
        "growth_dealt_median_elite_boss": round(statistics.median(gd), 2) if gd else None,
        "share_elite_boss_growth_over_2": round(sum(1 for g in ge if g >= 2.0) / len(ge), 3) if ge else None,
        "big_turn_median": round(statistics.median(big), 2) if big else None,
        "big_turn_dealt_median": round(statistics.median(bigd), 2) if bigd else None,
        "arrivals_per_fight": round(statistics.mean(r["arrivals"] for r in rs), 2),
        "turned_back_per_fight": round(statistics.mean(r["turned_back"] for r in rs), 2),
        "breaches_per_fight": round(statistics.mean(r["breaches"] for r in rs), 2),
        "falls_per_fight": round(statistics.mean(r["falls"] for r in rs), 2),
        "whetstones_per_fight": round(statistics.mean(r["whets"] for r in rs), 2),
        "seam_share": round(statistics.mean(1.0 if r["seam"] else 0.0 for r in rs), 3),
        "seam_cut_share": round(statistics.mean(1.0 if r["seam_cut"] else 0.0 for r in rs), 3),
        "ore_packed_per_fight": round(statistics.mean(r["packed"] for r in rs), 2),
        "advances_per_fight": round(statistics.mean(r["adv"] for r in rs), 2),
        "share_of_turns_making": {k: round(sum(r["makes"][k] for r in rs) / max(1, sum(r["makes"]["turns"] for r in rs)), 3)
                                  for k in ("strike", "wall", "whet", "light", "prop", "pack")},
    }


def by(rs, key):
    groups = {}
    for r in rs:
        groups.setdefault(r[key], []).append(r)
    return groups


def choice_census(rs):
    infos = [i for r in rs for i in r["infos"] if i]
    firsts = [i["firsts"] for i in infos]
    gaps = [i["gap"] for i in infos if i["gap"] is not None]
    close = sum(1 for g in gaps if g < 0.05) / max(1, len(gaps))
    agree = [1.0 if i.get("agree_greedy") else 0.0 for i in infos]
    return {"turns": len(infos), "distinct_first_cuts_median": statistics.median(firsts) if firsts else None,
            "share_first_cut_same_as_greedy": round(statistics.mean(agree), 3) if agree else None,
            "share_turns_close_runner_up_under_5pct": round(close, 3),
            "gap_median": round(statistics.median(gaps), 3) if gaps else None}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seeds", type=int, default=20)
    ap.add_argument("--pool", choices=("dev", "confirm"), default="dev",
                    help="the yard's seed pools (packages/sim/src/seeds.ts): dev for work, confirm to confirm")
    ap.add_argument("--example", action="store_true")
    ap.add_argument("--fight", default="the-ridge-stone")
    ap.add_argument("--seed", type=int, default=1_000_059, help="the example's seed (the dev pool's ninth)")
    ap.add_argument("--json", default=None)
    args = ap.parse_args()
    if args.example:
        return example(args.fight, args.seed)
    base = {"dev": 1_000_000, "confirm": 2_000_000}[args.pool]
    seeds = [base + i * 7 + 3 for i in range(args.seeds)]
    players = [Random_(), Greedy(), OnePly(), Search()]
    t0 = time.time()
    print(f"20 fights x {len(seeds)} seeds x {len(players)} players ({args.pool} pool, first {len(seeds)})", file=sys.stderr)
    res = run_all(seeds, players)
    report = {"population": {"fights": len(FIGHTS), "pool": args.pool, "seeds": len(seeds), "first": seeds[0], "last": seeds[-1],
                             "players": [p.name for p in players],
                             "hp_each_fight": HP0, "decks": "fixed by act (sim.py DECKS)"}}
    for p in players:
        rs = res[p.name]
        report[p.name] = {"all": summarize(rs), "by_act": {a: summarize(v) for a, v in sorted(by(rs, "act").items())},
                          "by_kind": {k: summarize(v) for k, v in sorted(by(rs, "kind").items())}}
    report["search"]["choice"] = choice_census(res["search"])
    # Paired: the same fight and seed, search against greedy.
    pairs = list(zip(res["greedy"], res["search"]))
    report["paired_search_vs_greedy"] = {
        "search_won_greedy_lost": sum(1 for g, s in pairs if s["won"] and not g["won"]),
        "greedy_won_search_lost": sum(1 for g, s in pairs if g["won"] and not s["won"]),
        "hp_lost_diff_median": statistics.median(g["hp_lost"] - s["hp_lost"] for g, s in pairs),
    }
    # The spike arms: Act 1's elite and boss and Act 2's elite, the act's deck alone, then plus one spike card.
    spike_fights = [f for f in FIGHTS if f[2] in ("elite", "boss")]
    arms = {}
    base = run_all(seeds, [Search()], fights=spike_fights, quiet=True)["search"]
    arms["deck alone"] = summarize(base)
    for arche, card in SPIKES.items():
        rs = run_all(seeds, [Search()], fights=spike_fights, extra=[card], quiet=True)["search"]
        arms[f"deck + {card[2]} ({arche})"] = summarize(rs)
    report["spike_arms_search_elite_boss"] = arms
    # Starter-only arm (Act 1 deck) on the Act 1 elite and boss: the spike's definition is the starter plus one card.
    starter = [C("pick")] * 5 + [C("wedge")] * 2 + [C("bar"), C("chisel"), C("pick", 0, "trowel")]
    a1 = [f for f in FIGHTS if f[1] == 1 and f[2] in ("elite", "boss")]
    st = {"starter alone": summarize(run_all(seeds, [Search()], fights=a1, deck_for=lambda f: starter, quiet=True)["search"])}
    for arche, card in SPIKES.items():
        st[f"starter + {card[2]} ({arche})"] = summarize(
            run_all(seeds, [Search()], fights=a1, deck_for=lambda f: starter, extra=[card], quiet=True)["search"])
    report["spike_arms_starter_act1_elite_boss"] = st
    report["seconds"] = round(time.time() - t0, 1)
    text = json.dumps(report, indent=1)
    print(text)
    if args.json:
        with open(args.json, "w") as fh:
            fh.write(text + "\n")


def example(fight, seed):
    """The worked example: one fight played by the searching player, printed turn by turn."""
    f = [x for x in FIGHTS if x[0] == fight][0]
    tr = []
    r = play_fight(f, Search(), seed, trace=tr)
    for t in tr:
        if t["when"] == "start":
            print(f"turn {t['turn']}  Wren {t['hp']}  wall {t['wall']}  edge {t['edge']}  lights {t['light']}  "
                  f"noise {t['noise']}  enemies {t['enemies']}")
            print(f"  hand {t['hand']}")
            for row in t["face"]:
                print("  |", row)
        else:
            print("  cuts:")
            for ln in t["line"]:
                print("    " + ln)
            print(f"  makes {t['made']}  dealt {t['dealt']}")
            print(f"  after the enemies: Wren {t['hp']}  wall {t['wall']}  told {t['told']}  noise {t['noise']}")
    print(json.dumps({k: v for k, v in r.items() if k != "infos"}))


if __name__ == "__main__":
    main()
