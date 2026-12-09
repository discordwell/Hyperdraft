#!/usr/bin/env python3
"""Throwaway simulation of T3 draft-2, Dusk (delve, round 1).

The rules simulated are section 3 of docs/yard/delve/mechanic/draft-2.md, in short:

- Day (the splinter uncovered). Wren holds 3 cards (at most 8). Each hour she works one card
  (a built thing or a draw), lets one go, digs the fight's seam, or only listens. Then the hour
  is paid: the next thing on the fight's call list comes to the edge (shown before she pays it;
  past the list's end, things that leap walls or carry their own light, each stronger), and she
  draws one card. Nothing acts by day. She covers the splinter when she chooses (dusk);
  nothing forces it.
- Night. No draw. The hand at dusk is the stock. Two things step in at dusk. Each hour: the
  works act (walls set their guard, props settle, lights hold things, the act's noise comes in
  at the second hour's start), Wren plays one card, swings, or knocks out a prop; the things in
  act on their shown intents; two more step in from the edge. The night ends when the edge is
  empty and nothing is left in the light.

Three players play the same fights on the same shuffles: random, greedy (works and digs
everything it can, then covers; at night plays the best card for this hour), and search (flat
Monte Carlo: every legal action valued by rollouts of the greedy policy on re-drawn hidden deck
orders). Run: python3 sim.py --out results.json   (standard library only, one process)
"""
import argparse
import json
import random
import statistics
import time

# --------------------------------------------------------------------------- content

TIER = {"fell": 1.0, "bluesilver": 1.5, "salt-iron": 2.0, "roots": 5.0}

# tool: dmg, hits, target. guard: amount. build: what, amount. draw: n. pail: hours.
CARDS = {
    "Pick Strike": ("tool", 8, 1, "one"),
    "Pick Strike+": ("tool", 11, 1, "one"),
    "Twin Chisel": ("tool", 5, 2, "one"),
    "Twin Chisel+": ("tool", 6, 2, "one"),
    "Heavy Pick": ("tool", 16, 1, "one"),
    "Cleave": ("tool", 5, 1, "all"),
    "Cleave+": ("tool", 7, 1, "all"),
    "Brace": ("guard", 8),
    "Brace+": ("guard", 11),
    "Shoulder the Roof": ("guard", 14),
    "Lay Slate": ("build", "wall", 5),
    "Drystone Wall": ("build", "wall", 8),
    "Set Lampstone": ("build", "light", 1),
    "Whetstone": ("build", "whet", 1),
    "Set a Prop": ("build", "prop", 4),
    "Read the Strata": ("draw", 2),
    "Pail of Daylight": ("pail", 2),
    "Keld's Temper": ("build", "temper", 1),   # Edge's spike
    "The Fold Wall": ("build", "fold", 8),      # Stone's spike
    "Lampstone Cairn": ("build", "cairn", 1),   # Light's spike
}

# name: hp, size, pattern of (intent, value), traits. Traits: "leaps" (passes walls),
# "lit" (carries its own light, so a light cannot hold it).
ENEMIES = {
    # Act 1, the Fell
    "wolf pup": (7, 1, (("hit", 3),), ()),
    "wolf": (12, 1, (("hit", 5),), ()),
    "gaunt wolf": (14, 1, (("hit", 6),), ("leaps",)),
    "risen stone": (24, 1, (("wait", 0), ("hit", 11)), ()),
    "noonman": (16, 1, (("hit", 6),), ("lit",)),
    "bear": (32, 1, (("hit", 10), ("wait", 0)), ()),
    "ridge stone": (80, 2, (("hit", 13), ("hit", 8), ("wait", 0)), ()),
    "noon captain": (54, 2, (("hit", 10), ("call", "noonman"), ("hit", 9)), ("lit",)),
    "great tor": (96, 3, (("hit", 12), ("hit", 8), ("call", "risen stone"), ("hit", 16), ("wait", 0)), ()),
    # Act 2, the Salt
    "elver": (10, 1, (("hit", 4),), ()),
    "salt-eel": (18, 1, (("hit", 7),), ("leaps",)),
    "road-crawler": (26, 1, (("hit", 9),), ()),
    "shell-beast": (44, 1, (("hit", 14), ("wait", 0)), ()),
    "stair watch": (30, 1, (("hit", 10),), ("lit",)),
    "salt serpent": (130, 2, (("hit", 18), ("hit", 12), ("wait", 0)), ()),
    "maren": (180, 3, (("hit", 18), ("call", "stair watch"), ("hit", 24), ("wait", 0)), ()),
    # Act 3, the Noon Hall
    "sleepwalker": (14, 1, (("hit", 5),), ()),
    "household": (28, 1, (("hit", 11),), ()),
    "heat-hungry": (34, 1, (("hit", 14), ("wait", 0)), ("leaps",)),
    "cage-tender": (40, 1, (("mend", 15), ("hit", 12)), ("lit",)),
    "first thing": (200, 2, (("hit", 24), ("hit", 16), ("wait", 0)), ()),
    "steward": (170, 2, (("hit", 16), ("call", "household"), ("mend", 20)), ()),
    "stowe": (300, 3, (("hit", 22), ("call", "household"), ("hit", 30), ("mend", 25)), ()),
}

NOISE_KIND = {1: "risen stone", 2: "salt-eel", 3: "household"}
PASSERS = {1: ("gaunt wolf", "noonman"), 2: ("salt-eel", "stair watch"), 3: ("heat-hungry", "cage-tender")}
WREN_HP = {1: 70, 2: 85, 3: 100}
SWING = 3
PROP_SETTLE = 6
STEP_IN = 2
HAND_START = 3
HAND_CAP = 8
DUG_VALUE = 4     # a block for the forge, less its noise billed in later fights (score units ~ HP)
WIN_BONUS = 100

STARTER = ["Pick Strike"] * 4 + ["Brace"] * 3 + ["Lay Slate"] * 2 + ["Set Lampstone"]
ACT1 = (["Pick Strike"] * 3 + ["Pick Strike+", "Twin Chisel", "Cleave"] + ["Brace"] * 2 + ["Brace+"]
        + ["Lay Slate"] * 2 + ["Set Lampstone", "Whetstone", "Set a Prop", "Read the Strata"])
DECKS = {
    "starter": (STARTER, "fell"),
    "act1": (ACT1, "bluesilver"),
    "edge2": (["Pick Strike+"] * 3 + ["Twin Chisel+"] * 2 + ["Heavy Pick", "Cleave+", "Brace", "Brace+",
              "Shoulder the Roof", "Whetstone", "Whetstone", "Read the Strata", "Lay Slate"], "salt-iron"),
    "stone2": (["Pick Strike+"] * 2 + ["Cleave+", "Brace", "Brace+"] + ["Drystone Wall"] * 3
               + ["Set a Prop", "Set a Prop", "Lay Slate", "Read the Strata", "Set Lampstone",
                  "The Fold Wall"], "bluesilver"),
    "light2": (["Pick Strike+"] * 3 + ["Twin Chisel+", "Brace", "Brace+"] + ["Set Lampstone"] * 3
               + ["Lay Slate", "Read the Strata", "Whetstone", "Pail of Daylight", "Lampstone Cairn"],
               "salt-iron"),
    "act1boss": (ACT1 + ["Pail of Daylight", "Pick Strike+"], "bluesilver"),
    "edge3": (["Pick Strike+"] * 3 + ["Twin Chisel+"] * 2 + ["Heavy Pick", "Cleave+", "Brace+", "Brace+",
              "Shoulder the Roof", "Whetstone", "Whetstone", "Read the Strata", "Drystone Wall",
              "Keld's Temper"], "roots"),
    "stone3": (["Pick Strike+"] * 2 + ["Cleave+", "Brace+", "Shoulder the Roof"] + ["Drystone Wall"] * 4
               + ["Set a Prop", "Set a Prop", "Read the Strata", "Read the Strata", "Set Lampstone",
                  "The Fold Wall", "Whetstone"], "salt-iron"),
    "light3": (["Pick Strike+"] * 3 + ["Twin Chisel+", "Cleave+", "Brace+", "Brace+"] + ["Set Lampstone"] * 4
               + ["Lay Slate", "Read the Strata", "Whetstone", "Pail of Daylight", "Lampstone Cairn"],
               "salt-iron"),
}

# The twenty fights: name, act, kind, own things, call list, seam blocks, act noise, decks played.
A2 = ["edge2", "stone2", "light2"]
A3 = ["edge3", "stone3", "light3"]
FIGHTS = [
    ("Wolves at the Fold", 1, "ordinary", ["wolf", "wolf"],
     ["wolf pup", "wolf pup", "wolf", "gaunt wolf", "wolf", "risen stone", "gaunt wolf", "bear"], 0, 0, ["starter"]),
    ("The Stones Get Up", 1, "ordinary", ["risen stone"],
     ["wolf pup", "wolf pup", "wolf", "risen stone", "wolf", "risen stone", "bear"], 2, 0, ["starter"]),
    ("Noonmen at the Mill", 1, "ordinary", ["noonman", "noonman"],
     ["wolf pup", "wolf pup", "wolf", "noonman", "risen stone", "noonman", "bear"], 0, 0, ["starter"]),
    ("Bears Awake", 1, "ordinary", ["bear"],
     ["wolf pup", "wolf pup", "wolf", "wolf", "gaunt wolf", "risen stone", "bear"], 2, 1, ["act1"]),
    ("Rime in the Vein", 1, "ordinary", ["risen stone", "risen stone"],
     ["wolf pup", "wolf pup", "risen stone", "wolf", "risen stone", "bear"], 3, 2, ["act1"]),
    ("The Ridge Stone", 1, "elite", ["ridge stone"],
     ["wolf pup", "wolf pup", "risen stone", "wolf", "risen stone", "risen stone"], 0, 1, ["act1"]),
    ("The Noon Captain", 1, "elite", ["noon captain", "noonman"],
     ["wolf pup", "wolf pup", "noonman", "wolf", "noonman", "risen stone"], 0, 2, ["act1"]),
    ("The Great Tor", 1, "boss", ["great tor"],
     ["wolf pup", "wolf pup", "risen stone", "risen stone", "wolf", "risen stone", "bear"], 0, 1, ["act1boss"]),
    ("Salt-Eels", 2, "ordinary", ["salt-eel", "salt-eel"],
     ["elver", "elver", "salt-eel", "salt-eel", "road-crawler", "salt-eel", "shell-beast"], 2, 0, A2),
    ("The Worn Road", 2, "ordinary", ["road-crawler", "road-crawler"],
     ["elver", "elver", "salt-eel", "road-crawler", "shell-beast", "road-crawler"], 0, 1, A2),
    ("The Shell", 2, "ordinary", ["shell-beast"],
     ["elver", "elver", "salt-eel", "salt-eel", "road-crawler", "shell-beast"], 2, 1, A2),
    ("The Stair Watch", 2, "ordinary", ["stair watch", "road-crawler"],
     ["elver", "elver", "stair watch", "salt-eel", "road-crawler", "shell-beast"], 0, 2, A2),
    ("The Salt Serpent", 2, "elite", ["salt serpent"],
     ["elver", "elver", "salt-eel", "salt-eel", "road-crawler", "salt-eel"], 0, 1, A2),
    ("Maren on the Salt Stair", 2, "boss", ["maren"],
     ["elver", "elver", "stair watch", "salt-eel", "stair watch", "road-crawler", "stair watch"], 0, 2, A2),
    ("The Cage-Tenders", 3, "ordinary", ["cage-tender", "cage-tender"],
     ["sleepwalker", "sleepwalker", "household", "cage-tender", "heat-hungry", "household"], 0, 0, A3),
    ("The Heat-Hungry", 3, "ordinary", ["heat-hungry", "heat-hungry"],
     ["sleepwalker", "sleepwalker", "heat-hungry", "household", "heat-hungry", "cage-tender"], 2, 0, A3),
    ("Noonfolk at the Gate", 3, "ordinary", ["household", "household", "household"],
     ["sleepwalker", "sleepwalker", "household", "heat-hungry", "household", "cage-tender"], 0, 1, A3),
    ("The First Thing", 3, "elite", ["first thing"],
     ["sleepwalker", "sleepwalker", "heat-hungry", "heat-hungry", "household"], 0, 1, A3),
    ("Stowe's Steward", 3, "elite", ["steward", "household"],
     ["sleepwalker", "sleepwalker", "household", "cage-tender", "household"], 0, 2, A3),
    ("Aldous Stowe", 3, "boss", ["stowe", "cage-tender"],
     ["sleepwalker", "sleepwalker", "household", "cage-tender", "household", "heat-hungry", "household"], 0, 2, A3),
]


def make_thing(name, grow=1.0):
    hp, size, pat, traits = ENEMIES[name]
    hp = int(round(hp * grow))
    if grow != 1.0:  # a stronger call is stronger in every number: health, hits and mending
        pat = tuple((k, int(round(v * grow)) if isinstance(v, int) else v) for k, v in pat)
    # name, hp, max hp, size, pattern, pattern index, leaps, lit
    return [name, hp, hp, size, pat, 0, "leaps" in traits, "lit" in traits]


# --------------------------------------------------------------------------- state

class S:
    __slots__ = ("act", "hp", "maxhp", "tier", "draw", "hand", "disc", "phase", "day_hours", "edge",
                 "calls", "base", "extra", "built", "inside", "walls", "lights", "whets", "props",
                 "temper", "fold", "cairn", "pail", "seam", "dug", "noise", "noise_due", "night_hours",
                 "guard", "absorb", "held", "over", "won", "dealt", "taken", "rng", "edge_at_dusk",
                 "stock_at_dusk")

    def copy(self):
        n = S.__new__(S)
        for k in S.__slots__:
            setattr(n, k, getattr(self, k))
        n.draw = list(self.draw)
        n.hand = list(self.hand)
        n.disc = list(self.disc)
        n.edge = [list(t) for t in self.edge]
        n.calls = list(self.calls)
        n.inside = [list(t) for t in self.inside]
        n.props = list(self.props)
        n.held = set(self.held)
        return n


def new_fight(fight, deck, rng):
    _, act, _, own, calls, seam, noise, _ = fight
    cards, tier = DECKS[deck] if isinstance(deck, str) else deck
    s = S()
    s.act = act
    s.hp = s.maxhp = WREN_HP[act]
    s.tier = TIER[tier]
    s.draw = list(cards)
    rng.shuffle(s.draw)
    s.hand, s.disc = [], []
    for _ in range(HAND_START):
        if s.draw:
            s.hand.append(s.draw.pop())
    s.phase = "day"
    s.day_hours = s.night_hours = 0
    s.edge = [make_thing(t) for t in own]
    s.calls = list(calls)
    s.base = tuple(calls)
    s.extra = 0
    s.built = 0
    s.inside = []
    s.walls = s.lights = s.whets = 0
    s.props = []
    s.temper = s.fold = s.cairn = False
    s.pail = 0
    s.seam, s.dug = seam, 0
    s.noise, s.noise_due = noise, False
    s.guard = s.absorb = 0
    s.held = set()
    s.over = s.won = False
    s.dealt = s.taken = 0
    s.edge_at_dusk = s.stock_at_dusk = 0
    s.rng = rng
    return s


def next_call(s):
    """What one more hour of day calls to the edge. Shown before the hour is paid. Past the end of
    the written list the dark sends what passes the works: by turns a thing that leaps walls and a
    thing that carries its own light, each 30% stronger than the one before."""
    if s.calls:
        return s.calls[0], 1.0
    return PASSERS[s.act][s.extra % 2], 1.3 ** (1 + s.extra)


def pay_hour(s):
    name, grow = next_call(s)
    if s.calls:
        s.calls.pop(0)
    else:
        s.extra += 1
    s.edge.append(make_thing(name, grow))
    s.day_hours += 1
    if s.draw and len(s.hand) < HAND_CAP:
        s.hand.append(s.draw.pop())


def intent(t):
    return t[4][t[5] % len(t[4])]


def threat(t):
    """The damage a thing's shown intent does this hour (intents are public, L8)."""
    kind, v = intent(t)
    return v if kind == "hit" else (6 if kind in ("call", "mend") else 0)


# --------------------------------------------------------------------------- actions

def legal(s):
    acts = []
    seen = set()
    if s.phase == "day":
        for i, c in enumerate(s.hand):
            if c in seen:
                continue
            seen.add(c)
            if CARDS[c][0] in ("build", "draw"):
                acts.append(("work", i))
            acts.append(("letgo", i))
        if s.seam > 0:
            acts.append(("dig",))
        if s.draw and len(s.hand) < HAND_CAP:
            acts.append(("listen",))
        acts.append(("cover",))
        return acts
    for i, c in enumerate(s.hand):
        if c in seen:
            continue
        seen.add(c)
        k = CARDS[c]
        if k[0] == "tool" and k[3] == "one":
            for j in range(len(s.inside)):
                acts.append(("play", i, j))
        elif k[0] == "draw" and not s.draw:
            continue
        else:
            acts.append(("play", i, -1))
    for j in range(len(s.inside)):
        acts.append(("swing", j))
    if s.props and s.inside:
        acts.append(("drop",))
    if not acts:
        acts.append(("wait",))
    return acts


def build(s, what, amount):
    s.built += 1
    if what in ("wall", "fold"):
        s.walls += amount
        if s.phase == "night":
            s.absorb += amount
        if what == "fold":
            s.fold = True
    elif what == "light":
        s.lights += amount
    elif what == "whet":
        s.whets += amount
    elif what == "prop":
        s.props.append(0)
    elif what == "temper":
        s.temper = True
    elif what == "cairn":
        s.cairn = True


def lit_mult(s, j):
    """A thing a light holds does not act, and it takes double damage (triple under the Cairn)."""
    return (3 if s.cairn else 2) if j in s.held else 1


def hit_thing(s, j, per_hit, hits):
    t = s.inside[j]
    mult = lit_mult(s, j)
    dmg = per_hit * hits * mult
    s.dealt += min(dmg, max(t[1], 0))
    t[1] -= dmg


def clear_dead(s):
    alive, held = [], set()
    for j, t in enumerate(s.inside):
        if t[1] > 0:
            if j in s.held:
                held.add(len(alive))
            alive.append(t)
    s.inside, s.held = alive, held


def swing_parts(s):
    per = int(round((8 if s.temper else SWING) * s.tier))
    return per, (2 if s.temper else 1) + s.whets


def apply(s, a):
    if s.phase == "day":
        if a[0] == "cover":
            dusk(s)
            return
        if a[0] == "work":
            c = s.hand.pop(a[1])
            k = CARDS[c]
            if k[0] == "build":
                build(s, k[1], k[2])
            else:
                for _ in range(k[1]):
                    if s.draw and len(s.hand) < HAND_CAP:
                        s.hand.append(s.draw.pop())
            s.disc.append(c)
        elif a[0] == "letgo":
            s.disc.append(s.hand.pop(a[1]))
        elif a[0] == "dig":
            s.seam -= 1
            s.dug += 1
        pay_hour(s)
        return
    if a[0] == "play":
        c = s.hand.pop(a[1])
        k = CARDS[c]
        if k[0] == "tool":
            per = int(round(k[1] * s.tier))
            hits = k[2] + s.whets
            for j in (range(len(s.inside)) if k[3] == "all" else [a[2]]):
                hit_thing(s, j, per, hits)
        elif k[0] == "guard":
            s.guard += k[1]
        elif k[0] == "build":
            build(s, k[1], k[2])
        elif k[0] == "draw":
            for _ in range(k[1]):
                if s.draw:
                    s.hand.append(s.draw.pop())
        elif k[0] == "pail":
            s.pail = k[1] - 1
            s.held = set(range(len(s.inside)))
        s.disc.append(c)
    elif a[0] == "swing":
        per, hits = swing_parts(s)
        hit_thing(s, a[1], per, hits)
    elif a[0] == "drop":
        w = max(s.props)
        s.props.remove(w)
        for j in range(len(s.inside)):
            s.dealt += min(w, max(s.inside[j][1], 0))
            s.inside[j][1] -= w
    clear_dead(s)
    enemies_act(s)


def dusk(s):
    s.phase = "night"
    s.edge_at_dusk = len(s.edge)
    s.stock_at_dusk = len(s.hand)
    for _ in range(STEP_IN):
        if s.edge:
            s.inside.append(s.edge.pop(0))
    s.noise_due = s.noise > 0
    start_hour(s)


def start_hour(s):
    s.night_hours += 1
    s.guard = 0
    if s.fold:
        s.walls += 2
    s.absorb = s.walls
    s.props = [w + PROP_SETTLE for w in s.props]
    if s.night_hours == 2 and s.noise_due:
        # The risk module's bill: the act's noise comes in at a later turn's start, told the hour
        # before. It adds things to the room (the chassis's waves) and writes nothing of the dusk module's.
        for _ in range(s.noise):
            s.inside.append(make_thing(NOISE_KIND[s.act]))
        s.noise_due = False
    s.held = set()
    if s.pail > 0 and s.inside:
        s.held = set(range(len(s.inside)))
        s.pail -= 1
    elif s.lights:
        cap = s.lights * (2 if s.cairn else 1)
        for j in sorted(range(len(s.inside)), key=lambda j: -threat(s.inside[j]) * s.inside[j][3]):
            t = s.inside[j]
            if not t[7] and t[3] <= cap:
                s.held.add(j)
                cap -= t[3]
    if not s.inside and not s.edge and not s.noise_due:
        s.over = s.won = True


def enemies_act(s):
    if not s.inside and not s.edge and not s.noise_due:
        s.over = s.won = True
        return
    calls = []
    for j, t in enumerate(s.inside):
        kind, v = intent(t)
        t[5] += 1
        if j in s.held:
            continue
        if kind == "hit":
            dmg = v
            g = min(s.guard, dmg)
            s.guard -= g
            dmg -= g
            if not t[6]:
                w = min(s.absorb, dmg)
                s.absorb -= w
                dmg -= w
                if s.fold and w:
                    t[1] -= w
            s.hp -= dmg
            s.taken += dmg
        elif kind == "call":
            calls.append(v)
        elif kind == "mend":
            hurt = max(s.inside, key=lambda u: u[2] - u[1])
            hurt[1] = min(hurt[2], hurt[1] + v)
    clear_dead(s)
    for name in calls:
        s.edge.insert(0, make_thing(name))
    if s.hp <= 0:
        s.over = True
        return
    for _ in range(STEP_IN):
        if s.edge:
            s.inside.append(s.edge.pop(0))
    if s.night_hours >= 60:
        s.over = True
        return
    start_hour(s)


def score(s):
    if s.won:
        return WIN_BONUS + s.hp + DUG_VALUE * s.dug
    left = sum(max(t[1], 0) for t in s.inside) + sum(t[1] for t in s.edge)
    return -left / 10.0


# --------------------------------------------------------------------------- players

def p_random(s):
    return s.rng.choice(legal(s))


def greedy_day(s):
    for i, c in enumerate(s.hand):
        if CARDS[c][0] in ("build", "draw"):
            return ("work", i)
    if s.seam > 0:
        return ("dig",)
    if len(s.hand) < 5 and s.draw:
        return ("listen",)
    return ("cover",)


def kill_value(s, t, d):
    return (20 + 2 * threat(t) + 0.5 * t[1]) if d >= t[1] else d * (0.5 + threat(t) / 20.0)


def greedy_night(s):
    incoming = sum(threat(t) for j, t in enumerate(s.inside) if j not in s.held)
    incoming = max(0, incoming - s.absorb - s.guard)
    best, bv = ("wait",), -1.0
    for i, c in enumerate(s.hand):
        k = CARDS[c]
        if k[0] == "guard":
            v = min(k[1], incoming) * 1.3
            cand = [(("play", i, -1), v)]
        elif k[0] == "tool":
            per = int(round(k[1] * s.tier))
            hits = k[2] + s.whets
            if k[3] == "all":
                v = sum(kill_value(s, t, per * hits * lit_mult(s, j))
                        for j, t in enumerate(s.inside))
                cand = [(("play", i, -1), v)]
            else:
                cand = [(("play", i, j), kill_value(s, t, per * hits * lit_mult(s, j)))
                        for j, t in enumerate(s.inside)]
        elif k[0] == "build":
            cand = [(("play", i, -1), 6.0 + 3 * len(s.edge))]
        elif k[0] == "pail":
            cand = [(("play", i, -1), 1.5 * sum(threat(t) for t in s.inside))]
        elif k[0] == "draw" and s.draw:
            cand = [(("play", i, -1), 8.0)]
        else:
            cand = []
        for a, v in cand:
            if v > bv:
                best, bv = a, v
    per, hits = swing_parts(s)
    for j, t in enumerate(s.inside):
        v = 0.9 * kill_value(s, t, per * hits * lit_mult(s, j))
        if v > bv:
            best, bv = ("swing", j), v
    if s.props and s.inside:
        w = max(s.props)
        v = sum(kill_value(s, t, w) for t in s.inside)
        if v > bv and (w >= 12 or not s.edge):
            best, bv = ("drop",), v
    return best


def p_greedy(s):
    return greedy_day(s) if s.phase == "day" else greedy_night(s)


def rollout(s):
    while not s.over:
        apply(s, p_greedy(s) if not (s.phase == "day" and s.day_hours > 30) else ("cover",))
    return score(s)


def finish_day(n, k):
    """Work on for k more hours the greedy way, then cover: one setting of the dusk dial."""
    for _ in range(k):
        if n.phase != "day":
            break
        b = greedy_day(n)
        if b == ("cover",):
            if n.draw and len(n.hand) < HAND_CAP:
                b = ("listen",)
            else:
                break
        apply(n, b)
    if n.phase == "day":
        apply(n, ("cover",))


def make_search(rollouts, dial=4):
    """Flat Monte Carlo over the legal actions, on common re-drawn deck orders (the order is hidden).
    By day each action is valued at its best setting of the dusk dial: the action, then 0 to `dial`
    more greedy hours, then cover. By night each action is valued by greedy rollouts to the end."""
    def p_search(s):
        acts = legal(s)
        if len(acts) == 1:
            return acts[0]
        orders = []
        for _ in range(rollouts):
            d = list(s.draw)
            s.rng.shuffle(d)
            orders.append(d)

        def value(a, k=None):
            tot = 0.0
            for d in orders:
                n = s.copy()
                n.draw = list(d)
                apply(n, a)
                if k is not None and n.phase == "day":
                    finish_day(n, k)
                tot += rollout(n)
            return tot / rollouts

        best, bv = None, -1e9
        for a in acts:
            if s.phase == "day" and a != ("cover",):
                v = max(value(a, k) for k in range(dial + 1))
            else:
                v = value(a)
            if v > bv:
                best, bv = a, v
        return best
    return p_search


# --------------------------------------------------------------------------- running

def card_rank(c):
    k = CARDS[c]
    if k[0] == "tool":
        return k[1] * (k[2] + 1) * (2 if k[3] == "all" else 1)
    if k[0] == "guard":
        return k[1]
    return 50


def play(fight, deck, seed, player, forced_cover=None):
    s = new_fight(fight, deck, random.Random(seed))
    s.rng = random.Random(seed * 7919 + 1)  # the players' own randomness, apart from the shuffle
    decisions = []
    while not s.over:
        if s.phase == "day" and forced_cover is not None:
            if s.day_hours >= forced_cover:
                a = ("cover",)
            else:
                a = greedy_day(s)
                if a == ("cover",):  # nothing left to work: watch, or let the weakest card go
                    if s.draw and len(s.hand) < HAND_CAP:
                        a = ("listen",)
                    elif s.hand:
                        a = ("letgo", min(range(len(s.hand)), key=lambda i: card_rank(s.hand[i])))
        elif s.phase == "day" and s.day_hours > 30:
            a = ("cover",)
        else:
            decisions.append((s.phase, len(legal(s))))
            a = player(s)
        apply(s, a)
    return s, decisions


def describe(t):
    kind, v = intent(t)
    return f"{t[0]} {max(t[1], 0)}/{t[2]} ({kind}{' ' + str(v) if kind != 'wait' else ''})"


def trace(fight_index, deck, seed, rollouts):
    """Play one fight with the search player and print every hour: the example fight of the doc."""
    fight = FIGHTS[fight_index]
    s = new_fight(fight, deck, random.Random(seed))
    s.rng = random.Random(seed * 7919 + 1)
    player = make_search(rollouts)
    print(f"{fight[0]}, deck {deck}, seed {seed}. Wren {s.hp}. Hand: {', '.join(s.hand)}. "
          f"Edge: {', '.join(t[0] for t in s.edge)}. Seam: {s.seam}. Noise: {s.noise}.")
    while not s.over:
        a = player(s)
        if s.phase == "day":
            nc = next_call(s)
            card = s.hand[a[1]] if a[0] in ("work", "letgo") else ""
            hand_before = list(s.hand)
            apply(s, a)
            if a[0] == "cover":
                print(f"  Dusk after {s.day_hours} hours. Stock: {', '.join(s.hand)}. Stand: walls {s.walls}, "
                      f"lights {s.lights}, whetstones {s.whets}, props {len(s.props)}"
                      f"{', Fold' if s.fold else ''}{', Cairn' if s.cairn else ''}. "
                      f"Step in: {'; '.join(describe(t) for t in s.inside)}. Edge: {', '.join(t[0] for t in s.edge)}.")
            else:
                drawn = [c for c in s.hand if c not in hand_before or s.hand.count(c) > hand_before.count(c)]
                print(f"  Day {s.day_hours}: {a[0]} {card}. Called: {nc[0]}{'' if nc[1] == 1 else ' x%.2f' % nc[1]}. "
                      f"Drew: {', '.join(sorted(set(drawn))) or '-'}. Hand {len(s.hand)}. Edge {len(s.edge)}.")
        else:
            hour = s.night_hours
            inside = '; '.join(('*' if j in s.held else '') + describe(t) for j, t in enumerate(s.inside))
            what = (f"{a[0]} {s.hand[a[1]]}" + (f" on {s.inside[a[2]][0]}" if a[2] >= 0 else "")) if a[0] == "play" \
                else (f"swing at {s.inside[a[1]][0]}" if a[0] == "swing" else a[0])
            hp0, walls0 = s.hp, s.absorb
            apply(s, a)
            print(f"  Night {hour}: in the light [{inside}]; wall {walls0}; Wren: {what}; "
                  f"Wren {hp0} -> {max(s.hp, 0)}.")
    print(f"  End: {'won' if s.won else 'lost'}; Wren {max(s.hp, 0)}/{s.maxhp}; day {s.day_hours} h, "
          f"night {s.night_hours} h; dug {s.dug}.")


def row_of(s):
    return {"won": s.won, "hp_lost": s.maxhp - max(s.hp, 0), "day_hours": s.day_hours,
            "edge_at_dusk": s.edge_at_dusk, "stock_at_dusk": s.stock_at_dusk, "night_hours": s.night_hours,
            "stand": s.built, "dug": s.dug, "stalled": s.night_hours >= 60}


def summarize(rows):
    def m(xs):
        return round(statistics.mean(xs), 2) if xs else None
    wins = [r for r in rows if r["won"]]
    return {
        "plays": len(rows),
        "win_rate": round(len(wins) / len(rows), 3),
        "hp_lost_mean": m([r["hp_lost"] for r in rows]),
        "hp_lost_in_wins": m([r["hp_lost"] for r in wins]),
        "day_hours_mean": m([r["day_hours"] for r in rows]),
        "edge_at_dusk_mean": m([r["edge_at_dusk"] for r in rows]),
        "stock_at_dusk_mean": m([r["stock_at_dusk"] for r in rows]),
        "night_hours_mean": m([r["night_hours"] for r in rows]),
        "night_hours_p90": sorted(r["night_hours"] for r in rows)[int(0.9 * (len(rows) - 1))],
        "built_mean": m([r["stand"] for r in rows]),
        "dug_share": round(sum(1 for r in rows if r["dug"]) / len(rows), 3),
        "stalled": sum(1 for r in rows if r.get("stalled")),
    }


MULT_STOCK = ["Pick Strike+", "Twin Chisel+", "Heavy Pick", "Pick Strike+", "Twin Chisel+", "Pick Strike+",
              "Cleave+"]


def night_damage(tier, whets, stock_size, temper=False, hours=8):
    """Damage over `hours` night hours against one thing too big to kill: a stock of `stock_size`
    tool cards (the day's reach), `whets` whetstones standing (the stand), at `tier` (the ladder)."""
    stock = MULT_STOCK[:stock_size]
    s = new_fight(FIGHTS[0], (stock, tier), random.Random(0))
    s.hand, s.draw = list(stock), []
    s.whets, s.temper = whets, temper
    s.phase = "night"
    s.inside = [["block of the world", 10 ** 6, 10 ** 6, 9, (("wait", 0),), 0, False, False]]
    s.edge = []
    total = 0
    for _ in range(hours):
        a = greedy_night(s)
        before = s.inside[0][1]
        apply(s, a)
        total += before - s.inside[0][1]
    return total


def run(args):
    t0 = time.time()
    players = {"random": p_random, "greedy": p_greedy, "search": make_search(args.rollouts, args.dial)}
    seeds = {"random": args.seeds, "greedy": args.seeds, "search": args.search_seeds}
    out = {"population": {}, "by_player": {}, "by_deck": {}, "by_act": {}, "decisions": {},
           "per_fight": [], "window": [], "spikes": {}, "multiply": []}
    allrows = {p: [] for p in players}
    groups = {}
    dec = {p: {"day": [], "night": []} for p in players}
    for fi, fight in enumerate(FIGHTS):
        if args.only_act and fight[1] != args.only_act:
            continue
        for deck in fight[7]:
            row = {"fight": fight[0], "act": fight[1], "kind": fight[2], "deck": deck}
            for pname, pfn in players.items():
                rs = []
                for sd in range(seeds[pname]):
                    st, ds = play(fight, deck, 1000 * fi + sd, pfn)  # the same shuffles for every player
                    r = row_of(st)
                    rs.append(r)
                    allrows[pname].append(r)
                    arch = deck if deck in ("starter", "act1", "act1boss") else deck[:-1]
                    groups.setdefault(("deck", pname, arch), []).append(r)
                    groups.setdefault(("act", pname, fight[1]), []).append(r)
                    for ph, n in ds:
                        dec[pname][ph].append(n)
                row[pname] = summarize(rs)
            out["per_fight"].append(row)
            print(f"{fight[0][:24]:24s} {deck:7s} " + "  ".join(
                f"{p[0]}: {row[p]['win_rate']:.2f}/{row[p]['hp_lost_mean']}/d{row[p]['day_hours_mean']}"
                f"/n{row[p]['night_hours_mean']}" for p in players), flush=True)
    for p in players:
        out["by_player"][p] = summarize(allrows[p])
        out["decisions"][p] = {
            ph: {"n": len(v), "median_legal": statistics.median(v) if v else None,
                 "p90_legal": sorted(v)[int(0.9 * (len(v) - 1))] if v else None, "max_legal": max(v) if v else None}
            for ph, v in dec[p].items()}
    for (g, p, k), rs in sorted(groups.items(), key=lambda x: str(x[0])):
        out["by_" + g][f"{p}/{k}"] = summarize(rs)

    # The window: greedy work, dusk forced at hour h, greedy night. How many day lengths score
    # within 10 points (about 10 HP) of the best one?
    for fi, fight in enumerate(FIGHTS):
        for deck in fight[7]:
            by_h, win_h = [], []
            for h in range(0, 13):
                ends = [play(fight, deck, 50000 + 1000 * fi + sd, p_greedy, forced_cover=h)[0]
                        for sd in range(args.window_seeds)]
                by_h.append(round(statistics.mean(score(e) for e in ends), 1))
                win_h.append(round(sum(e.won for e in ends) / len(ends), 2))
            best = max(by_h)
            out["window"].append({"fight": fight[0], "deck": deck, "score_by_dusk_hour": by_h,
                                  "win_rate_by_dusk_hour": win_h,
                                  "best_hour": by_h.index(best),
                                  "hours_within_10": sum(1 for v in by_h if v >= best - 10),
                                  "hours_within_10pct": sum(1 for v in by_h if v >= best - 0.1 * abs(best))})
    print("window done", round(time.time() - t0), flush=True)

    # Spikes: each archetype's Act 3 deck against the same deck without its spike (search, Act 3).
    def swap(deck, old, new):
        cards, tier = DECKS[deck]
        return ([new if c == old else c for c in cards], tier)
    spike_pairs = {
        "edge: roots-metal (tier 5) against salt-iron (tier 2), no Temper":
            ((swap("edge3", "Keld's Temper", "Pick Strike+")[0], "roots"), (swap("edge3", "Keld's Temper",
                                                                                 "Pick Strike+")[0], "salt-iron")),
        "stone: The Fold Wall against a Drystone Wall in its place": ("stone3", swap("stone3", "The Fold Wall",
                                                                                     "Drystone Wall")),
        "light: Lampstone Cairn against a Set Lampstone in its place": ("light3", swap("light3", "Lampstone Cairn",
                                                                                       "Set Lampstone")),
        "edge, tried: Keld's Temper against a Pick Strike+ in its place, both salt-iron":
            ((DECKS["edge3"][0], "salt-iron"), (swap("edge3", "Keld's Temper", "Pick Strike+")[0], "salt-iron")),
    }
    a3 = [(fi, f) for fi, f in enumerate(FIGHTS) if f[1] == 3]
    for label, (deck, without) in spike_pairs.items():
        res = {}
        for name, dk in (("with", deck), ("without", without)):
            ends = [play(f, dk, 90000 + 1000 * fi + sd, make_search(args.rollouts))[0]
                    for fi, f in a3 for sd in range(args.spike_seeds)]
            s = summarize([row_of(e) for e in ends])
            res[name] = {k: s[k] for k in ("plays", "win_rate", "hp_lost_mean", "day_hours_mean", "night_hours_mean")}
            # how often a card spike was put into play (worked or played) in the fight
            res[name]["card_spike_in_play"] = sum(int(e.temper or e.fold or e.cairn) for e in ends)
        out["spikes"][label] = res
        print("spike", label, res, flush=True)

    # Multiplication: damage over an 8-hour night against a thing too big to kill, by the ladder
    # (tier), the stand (whetstones) and the day's reach (cards in the stock at dusk).
    for tier in ("fell", "bluesilver", "salt-iron", "roots"):
        for whets in (0, 1, 2):
            for stock in (3, 5, 7):
                out["multiply"].append({"tier": tier, "whetstones": whets, "stock": stock,
                                        "night_damage_8h": night_damage(tier, whets, stock)})

    out["population"] = {
        "fights": len(FIGHTS),
        "fight_deck_pairs": sum(len(f[7]) for f in FIGHTS),
        "plays_per_pair": seeds,
        "search_rollouts_per_action": args.rollouts,
        "window": f"13 dusk hours x {args.window_seeds} shuffles per pair, greedy player",
        "spikes": f"6 Act 3 fights x {args.spike_seeds} shuffles, search player, with and without",
        "seed_rule": "fight i, shuffle k is seed 1000*i+k; every player sees the same shuffles",
        "seconds": round(time.time() - t0, 1),
    }
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seeds", type=int, default=200)
    ap.add_argument("--search-seeds", type=int, default=40)
    ap.add_argument("--rollouts", type=int, default=8)
    ap.add_argument("--window-seeds", type=int, default=100)
    ap.add_argument("--spike-seeds", type=int, default=20)
    ap.add_argument("--out", default="results.json")
    ap.add_argument("--dial", type=int, default=4,
                    help="extra day hours the search player tries after each day action (0: none)")
    ap.add_argument("--only-act", type=int, default=0, help="play only this act's fights (0: all)")
    ap.add_argument("--trace", nargs=3, metavar=("FIGHT_INDEX", "DECK", "SEED"),
                    help="print one fight hour by hour with the search player, and stop")
    args = ap.parse_args()
    if args.trace:
        trace(int(args.trace[0]), args.trace[1], int(args.trace[2]), args.rollouts)
        return
    out = run(args)
    with open(args.out, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({"by_player": out["by_player"], "population": out["population"]}, indent=1))


if __name__ == "__main__":
    main()
