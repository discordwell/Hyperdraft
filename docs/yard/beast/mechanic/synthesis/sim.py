"""Throwaway simulation of beast's decided mechanic (T3 synthesis, revised in round 2; docs/yard/beast/mechanic/synthesis.md):
the pen, with noise as a card's price.

From the checkout's root, with YARD_TARGETS=yard/harness/targets.ts (the measure's shape and line are read there; it stops
without it):

    python3 sim.py --pool dev --seeds 40 --out <scratch>/results-dev.json    the document's readings (also --pool confirm)
    python3 show.py <scratch>/results-dev.json                               prints a result (write into a scratch folder)
    python3 sim.py --example eyes --seed 4 --deck "Last to Leave,Steel Bars,Found You!"     section 9's fight
    the parts (--only): players, acts, routes, dare, and round 2's grown (the fights of each act's things), finds (what a
      card found does to the starter) and crowd (the routes in a long room that holds a crowd)
    one rule the other way (section 14.4), each with --only players,acts,routes:
      --no-calm (a thing a burst lets out stays at its nerve)   --safe-free (a Safe thing rattles nothing)
      --variant noclock (the hundred days' variant)             --mega-any (Megaphone on any card, at the nearest thing)
      --echo press (the full-house count)                       --strain 0.72 | 1.25 (every thing's strain, fork 3)
      --draw five (round 1's hand: five cards whatever the deck's size)   --size 0.8 | 1.25 (every thing's nerve and strain)
      --days-free (round 1's day cards: they chalk days on an empty pen too)   --pot-stays (round 1's pot: nothing takes it)

Built from draft-1's sim.py (the pen and the door), with: no energy; every card is loud, and its noise is Fright on
every loose thing (draft-3); every held thing rattles, and a day is chalked for each bar rattled away (the judges'
count); Hype and Megaphone (draft-3) beside the pot and the hundred days; dares that name their own bet; acts played
with health carried (draft-3's method). In the code a card's Loud number is its `noise`, the Hype route is "loud" and
the full house is "pile".

Round 2's rules (each with its switch above): he goes through his deck every two turns, and a card played stays out
until the turn ends; a day card chalks its days only while someone is behind the door; a thing the pot brings in takes
its share of it.

Nothing here is the game's code; T4 writes the modules. One process, no pool. Seeds are the yard's dev and confirm pools
(packages/sim/src/seeds.ts: base + i * 7 + 3). Players never read the draw pile's order. Every number is a draft's.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import random
import re
import statistics
from dataclasses import dataclass, field

POOL_BASE = {"dev": 1_000_000, "confirm": 2_000_000}


def seedsOf(pool, n):
    return [POOL_BASE[pool] + i * 7 + 3 for i in range(n)]


# ---------------------------------------------------------------------------------------------------------------------
# Rules. Every number is a draft number.

DRAW = 5             # the least he draws
DRAW_RULE = "half"   # "half": he goes through his deck every two turns (drawOf); "five": round 1's hand; "ceil": half the deck
                     # rounded up every turn, which freezes an odd deck into two halves for the whole fight (section 14.9)
BEAST_HP = 70
SOFTER = 0.75        # Shaken: a thing at half its nerve or more hits a quarter softer
RILED = 1.5          # a thing a burst lets out hits half again as hard that turn
TURN_CAP = 25
HUNDRED = 100        # LN7 (2026-12-10, the owner's example as given): a door with a hundred days on it locks by itself
VARIANT = "given"    # "given": the lock at a hundred; "noclock" (L75): no lock, every ten days are a bar rattling cannot take
MEGA_ANY = False
BRAVER = 0           # 1.25: a thing a burst lets out is a quarter braver (draft-3's cost of a run-out)
CALM = True          # a thing a burst lets out falls to half its nerve (False: it stays at its nerve and runs in again, draft-1's rule)
ECHO_COUNT = "pen"  # Everybody Back In reads the things gone in on this press ("press"), or the things in the pen ("pen")
ECHO_RATE = 2
RATTLE = {"safe": 1, "euclid": 2, "keter": 4}  # every held thing rattles, a Safe one least
SAFE_FREE = False    # draft-1's rule, for the comparison: a Safe thing rattles nothing
DARE_WIN, DARE_NEAR, DARE_FAR = 2.0, 0.7, 1.3  # the leaf's prices for an open dare (the risk module's `value`)
DARE_TURNS = 1       # a dare is judged at the end of the turn after it is taken
DARE_DRAW = 0        # draft-1 paid a won dare two cards; the decided dare pays prize money (counted, not priced here)
FORFEIT = 7
POT_SPENT = True     # round 2: a thing the prize brings in takes its share of it, nearest first (False: round 1's, the pot stays whole)
DAYS_HELD = True     # round 2: a day card chalks its days only while someone is behind the door (False: round 1's, on any pen)
FORFEIT_STEP = 3     # each dare already open raises the next one's forfeit


@dataclass(frozen=True)
class FoeDef:
    kind: str
    nerve: int
    strain: int
    cls: str
    intents: tuple  # each (hit, times)


FOES = {
    "moth": FoeDef("moth", 10, 7, "safe", ((5, 1), (7, 1))),
    "chair": FoeDef("chair", 9, 6, "safe", ((6, 1), (6, 1))),
    "guard": FoeDef("guard", 16, 10, "euclid", ((8, 1), (11, 1))),
    "hands": FoeDef("hands", 12, 8, "euclid", ((3, 2), (9, 1))),
    "rats": FoeDef("rats", 22, 13, "euclid", ((4, 3), (6, 1))),
    "eyes": FoeDef("eyes", 34, 21, "keter", ((10, 1), (6, 1), (14, 1))),
    "monitor": FoeDef("monitor", 40, 25, "keter", ((14, 1), (8, 1), (18, 1))),
    "counting": FoeDef("counting", 80, 45, "keter", ((8, 1), (10, 1), (6, 2), (24, 1))),
}

FIGHTS = {
    "moths": ["moth", "moth", "moth"],
    "guards": ["guard", "guard"],
    "drain": ["hands", "hands", "moth"],
    "chairs": ["chair", "chair", "guard"],
    "rats": ["rats", "moth"],
    "eyes": ["eyes", "moth"],
    "monitor": ["monitor", "guard"],
    "boss": ["counting", "moth", "moth"],
}
# What grows from act to act (section 10.5), as draft numbers: every thing's nerve and strain, and its hits by less. A
# setting is (nerve and strain times, hits times). "x1.5" and "x2" are the referee's probe of round 1 (hits as written).
GROWN = {"act 1": (1.0, 1.0), "x1.5": (1.5, 1.0), "x2": (2.0, 1.0), "act 2": (1.5, 1.25), "act 3": (2.0, 1.5)}
QUEUE = ["guard", "guard", "moth", "moth", "chair", "hands"]  # a crowd of six: the gate's queue (story 6.2)
KIND = {"moths": "plain", "guards": "plain", "drain": "plain", "chairs": "plain", "rats": "plain", "eyes": "hard", "monitor": "hard", "boss": "boss"}
ACT = ["moths", "chairs", "drain", "guards", "rats", "eyes", "REST", "boss"]  # an act in order, health carried
REST = 0.3

# A card: its noise (Fright on every loose thing), its target, its route, what it reads (the module's `scales`), and
# its plain effects. The effects with a rule of their own are in play().
CARDS = {
    # the starter
    "Surprise!": dict(noise=1, t="foe", route="starter", fright=5),
    "Put Up Bars": dict(noise=1, route="starter", bars=6),
    "Lean on It": dict(noise=0, route="starter", block=5, bars=2),
    "Duck": dict(noise=0, route="starter", block=6),
    "Hello, Everybody!": dict(noise=4, route="starter"),
    # plain finds
    "Found You!": dict(noise=2, t="foe", route="plain", fright=12),
    "Steel Bars": dict(noise=2, route="plain", bars=13),
    "Take Cover": dict(noise=0, route="plain", block=12),
    "Read Me the Rules": dict(noise=1, route="plain", draw=2),
    "Lights Out": dict(noise=5, route="plain"),
    "Hold the Door": dict(noise=0, route="plain", bars=5),
    "Squeeze In": dict(noise=1, route="plain", reads="things in the pen"),
    "Head Count": dict(noise=0, route="plain", reads="things in the pen"),
    "Mixed Company": dict(noise=1, route="variety", reads="kinds in the pen"),
    # the pot
    "A Prize Nobody Asked For": dict(noise=1, route="pot", pot=5),
    "Raise the Stakes": dict(noise=1, route="pot", reads="the pot"),
    "You Haven't Heard the Prize!": dict(noise=1, t="foe", route="pot", reads="the pot"),
    # the hundred days
    "A Week Goes By": dict(noise=0, route="days", days=7, bars=2),
    "Tally": dict(noise=0, route="days", days=2, draw=1),
    "Jump Cut": dict(noise=1, route="days", reads="days on the door"),
    "Day One Hundred": dict(noise=0, route="days", reads="days on the door"),
    # loud
    "Turn It Up": dict(noise=1, route="loud", hype=3),
    "Hype Man": dict(noise=3, route="loud", hype=5),
    "Wait For It": dict(noise=0, route="loud", hype=2, block=4),
    "Megaphone": dict(noise=1, route="loud", reads="your Hype", power=True),
    "The Unboxing": dict(noise=1, t="foe", route="loud", reads="your Hype"),
    "Crowd Barrier": dict(noise=1, route="loud", reads="your Hype"),
    # pile-in
    "Everybody Back In": dict(noise=1, route="pile", reads="things gone in on this press", power=True),
    "Room for One More": dict(noise=1, t="foe", route="pile", bars=5, fright=4),
    # dares (the risk module's cards)
    "Last to Leave": dict(noise=0, route="dare", bars=10, dare=1),   # the bet: the door shuts on one by the end of his next turn
    "I Bet I Can": dict(noise=6, route="dare", dare=2),               # the bet: on two
    # the same cards with no bet, and plain finds for the same slots: the dare's controls
    "Last to Leave (no bet)": dict(noise=0, route="control", bars=10),
    "I Bet I Can (no bet)": dict(noise=6, route="control"),
    # a card that does nothing: what a find costs by the deck's size alone (section 14.8)
    "Blank": dict(noise=0, route="control"),
}
DRAWS = {n for n, c in CARDS.items() if c.get("draw")} | {"Head Count"}
QUIET_BLOCK = {n for n, c in CARDS.items() if c.get("block") and c["noise"] == 0}

STARTER = ["Surprise!"] * 4 + ["Put Up Bars"] * 2 + ["Lean on It"] * 2 + ["Duck", "Hello, Everybody!"]
POOL = [n for n, c in CARDS.items() if c["route"] not in ("starter", "control")]

PLAIN7 = ["Surprise!", "Put Up Bars", "Duck", "Found You!", "Steel Bars", "Take Cover", "Lean on It"]  # seven plain cards: a deck of seventeen with no route

ROUTES = {
    "pot": {"scalers": ["Raise the Stakes", "Raise the Stakes", "You Haven't Heard the Prize!"], "partners": ["A Prize Nobody Asked For", "A Prize Nobody Asked For", "Steel Bars", "Steel Bars"]},
    "days": {"scalers": ["Jump Cut", "Jump Cut", "Day One Hundred"], "partners": ["A Week Goes By", "A Week Goes By", "Tally", "Hold the Door"]},
    "loud": {"scalers": ["Megaphone", "The Unboxing", "Crowd Barrier"], "partners": ["Turn It Up", "Turn It Up", "Hype Man", "Wait For It"]},
    "pile": {"scalers": ["Everybody Back In"], "partners": ["Squeeze In", "Squeeze In", "Hold the Door", "Head Count"]},
}


# ---------------------------------------------------------------------------------------------------------------------
# State

@dataclass
class Foe:
    d: FoeDef
    nerve: int
    strain: int
    fright: int = 0
    where: str = "loose"  # loose | pen | caught
    step: int = 0
    riled: bool = False

    def copy(self):
        return Foe(self.d, self.nerve, self.strain, self.fright, self.where, self.step, self.riled)


@dataclass
class S:
    hp: int
    hand: list
    draw: list
    disc: list
    foes: list
    block: int = 0
    bars: int = 0
    days: int = 0
    pot: int = 0
    hype: int = 0
    mega: bool = False     # Megaphone is down
    echo: bool = False     # Everybody Back In is down
    quiet: bool = False    # Hold the Door: no rattle this enemy turn
    haul: int = 0          # the fight's haul: k*k for every door shut on k things
    total: int = 0         # things caught this fight
    extraDraw: int = 0     # the risk module's draw: two cards for each dare won
    turn: int = 1
    dares: list = field(default_factory=list)
    forfeits: list = field(default_factory=list)
    stats: dict = field(default_factory=dict)
    over: str | None = None
    lab: float = 0         # the long room's scale, 0 in an ordinary fight
    price: tuple = (0, 0, 0, 0)  # what the deck turns a day, a point of the pot, a point of Hype and a thing held into
    hand_n: int = DRAW     # what he draws each turn in this fight
    rs: object = None      # the fight's own generator for a reshuffle in the middle of a turn (shared by copies)
    wave: tuple = ()       # the long room's things, in the order they walk in
    fresh: bool = False    # the draw pile has been shuffled and has not yet given its first hand
    played: list = field(default_factory=list)  # cards played this turn: they join the discard pile as the turn ends

    def copy(self):
        return S(self.hp, list(self.hand), list(self.draw), list(self.disc), [f.copy() for f in self.foes], self.block,
                 self.bars, self.days, self.pot, self.hype, self.mega, self.echo, self.quiet, self.haul, self.total,
                 self.extraDraw, self.turn, [dict(d) for d in self.dares], list(self.forfeits), {}, self.over, self.lab, self.price,
                 self.hand_n, self.rs, self.wave, self.fresh, list(self.played))


def inPen(s):
    return [f for f in s.foes if f.where == "pen"]


def loose(s):
    return [f for f in s.foes if f.where == "loose"]


def strainOf(fs):
    return sum(f.strain for f in fs)


def holds(s):
    """What the pen's bars hold: the bars, and in the no-clock variant a bar for every ten days on the door."""
    return s.bars + (s.days // 10 if VARIANT == "noclock" else 0)


def stat(s, key, v=1):
    s.stats[key] = s.stats.get(key, 0) + v


def reading(s, card, n):
    s.stats.setdefault("reads", {}).setdefault(card, []).append(n)


def work(s, n):
    """The caging done this turn: Fright put on below a thing's nerve, the pot's share of a nerve as the thing bolts,
    and each pen's strain as its door shuts (by bars or by the hundred days). The stand-in for the harness's growth
    line, which reads health lost."""
    w = s.stats.setdefault("work", {})
    w[s.turn] = w.get(s.turn, 0) + n


def scare(s, f, n):
    if n <= 0 or f.where != "loose":
        return
    work(s, max(0, min(f.fright + n, f.nerve) - min(f.fright, f.nerve)))
    f.fright += n


def newFoe(kind, scale=1.0):
    """In the long room only a thing's nerve is scaled: the harness's measure scales health, and strain is the module's."""
    d = FOES[kind]
    return Foe(d, round(d.nerve * scale), d.strain)


def nearest(s):
    """The loose thing nearest its nerve that has not reached it."""
    c = [f for f in loose(s) if f.fright + s.pot < f.nerve]
    return min(c, key=lambda f: f.nerve - f.fright - s.pot) if c else None


# ---------------------------------------------------------------------------------------------------------------------
# Cards

def play(s: S, i: int, target):
    name = s.hand.pop(i)
    c = CARDS[name]
    foe = s.foes[target] if target is not None else None
    k = len(inPen(s))
    stat(s, "played")
    if not c.get("power"):
        s.played.append(name)  # it stays out until the turn ends, so no card is played twice in a turn; a power is used up
    if c.get("fright"):
        scare(s, foe, c["fright"])
    s.bars += c.get("bars", 0)
    s.block += c.get("block", 0)
    passing = k > 0 or not DAYS_HELD  # a day passes for somebody: never for an empty pen
    if passing:
        s.days += c.get("days", 0)
    s.pot += c.get("pot", 0)
    s.hype += c.get("hype", 0)
    if c.get("draw"):
        drawN(s, c["draw"])
    if c.get("dare"):
        s.dares.append({"due": s.turn + DARE_TURNS, "need": c["dare"], "since": s.total, "forfeit": FORFEIT + FORFEIT_STEP * len(s.dares)})
        stat(s, "dares")
    if name == "Hold the Door":
        s.quiet = True
    elif name == "Squeeze In":
        reading(s, name, k)
        s.bars += 5 * k
    elif name == "Head Count":
        reading(s, name, k)
        drawN(s, min(k, 3))
    elif name == "Mixed Company":
        kinds = len({f.d.kind for f in inPen(s)})
        reading(s, name, kinds)
        s.bars += 6 * kinds
    elif name == "Raise the Stakes":
        reading(s, name, s.pot)
        s.pot *= 2
    elif name == "You Haven't Heard the Prize!":
        reading(s, name, s.pot)
        scare(s, foe, 2 + s.pot)
    elif name == "Jump Cut":
        reading(s, name, s.days if passing else 0)
        if passing:
            s.days *= 2
    elif name == "Day One Hundred":
        reading(s, name, s.days)
        for f in loose(s):
            scare(s, f, s.days // 4)
    elif name == "Megaphone":
        reading(s, name, s.hype)
        s.mega = True
    elif name == "The Unboxing":
        reading(s, name, s.hype)
        scare(s, foe, 3 * s.hype)
    elif name == "Crowd Barrier":
        reading(s, name, s.hype)
        s.bars += s.hype
    elif name == "Everybody Back In":
        s.echo = True
    # Megaphone: each card he aims at a thing frightens it by his Hype as well (MEGA_ANY: a card with no target
    # frightens the loose thing nearest its nerve, draft-3's rule, kept for the comparison)
    if s.mega and s.hype > 0 and name != "Megaphone":
        t = foe if foe is not None and foe.where == "loose" else (nearest(s) if MEGA_ANY else None)
        if t is not None:
            reading(s, "Megaphone", s.hype)
            scare(s, t, s.hype)
    # the card's noise: Fright on every loose thing
    for f in loose(s):
        scare(s, f, c["noise"])


def drawOf(n):
    """What he draws from a fresh pile of n cards (section 2.2)."""
    return max(DRAW, math.ceil(n / 2)) if DRAW_RULE != "five" else DRAW


def turnDraw(s, rng):
    """The turn's draw (section 2.2). He goes through his deck every two turns: from a freshly shuffled pile he draws
    half of what is in it, rounded up; on his next turn, what is left of it; and never fewer than five. The pile is
    shuffled again whenever it runs out, at a turn's start or under a card that draws."""
    if DRAW_RULE == "five":
        n = DRAW
    elif DRAW_RULE == "ceil":
        n = s.hand_n
    else:
        if not s.draw:
            s.draw, s.disc = s.disc, []
            rng.shuffle(s.draw)
            s.fresh = True
        if s.fresh:
            n = max(DRAW, math.ceil(len(s.draw) / 2))
            s.fresh = False
        else:
            n = max(DRAW, len(s.draw))
    drawN(s, n + s.extraDraw, rng)
    stat(s, "hand_cards", len(s.hand))
    s.stats["hand_max"] = max(s.stats.get("hand_max", 0), len(s.hand))


def drawN(s: S, n: int, rng=None):
    for _ in range(n):
        if not s.draw:
            if not s.disc:
                return
            s.draw, s.disc = s.disc, []
            (rng or s.rs).shuffle(s.draw)
            s.fresh = True  # a newly shuffled pile: his next turn takes half of what is left in it
        s.hand.append(s.draw.pop())


def legalPlays(s: S):
    out, seen = [], set()
    for i, name in enumerate(s.hand):
        if name in seen or name == "Blank":  # the card that does nothing is never played: it would only thin a player's beam
            continue
        seen.add(name)
        if CARDS[name].get("t") == "foe":
            out += [(i, j) for j, f in enumerate(s.foes) if f.where == "loose"]
        else:
            out.append((i, None))
    return out


# ---------------------------------------------------------------------------------------------------------------------
# The turn's end (the defining module's turnEnd, then the risk module's), the enemy turn, the next turn's start

def bolters(s):
    """Who runs at the press: every loose thing at its nerve, and those the prize covers. The prize is shared out nearest
    first, and each thing it brings in takes what it was short by (round 1: the pot counted whole toward every nerve)."""
    if not POT_SPENT:
        return [f for f in s.foes if f.where == "loose" and f.fright + s.pot >= f.nerve]
    out, left = [], s.pot
    for f in sorted((f for f in s.foes if f.where == "loose"), key=lambda f: f.nerve - f.fright):
        short = max(0, f.nerve - f.fright)
        if short > left:
            break
        left -= short
        out.append(f)
    return out


def endTurn(s: S, payload: str, rng, draw_next=True):
    # 1. bolt: every loose thing whose Fright, with the pot, has reached its nerve runs into the pen. With Everybody
    #    Back In down, each one going in frightens every loose thing, and the run repeats until nobody moves.
    went = 0
    while True:
        c = bolters(s)
        if not c:
            break
        for f in sorted(c, key=lambda f: f.nerve - f.fright):
            f.where = "pen"
            went += 1
            stat(s, "bolted")
            work(s, max(0, f.nerve - f.fright))
            if POT_SPENT:
                s.pot -= max(0, f.nerve - f.fright)  # it takes its share of the prize in with it
            if s.echo:
                n = ECHO_RATE * (went if ECHO_COUNT == "press" else len(inPen(s)))
                reading(s, "Everybody Back In", went if ECHO_COUNT == "press" else len(inPen(s)))
                for g in loose(s):
                    scare(s, g, n)
                break  # see who that moved
        if not s.echo:
            break
    if went >= 2:
        stat(s, "press2")
    pen = inPen(s)
    need = strainOf(pen)
    locked = VARIANT == "given" and s.days >= HUNDRED and bool(pen)
    # 2. the pen holds, or bursts; a door that holds is shut or held open
    if pen and not locked and holds(s) < need:
        stat(s, "bursts")
        s.bars = 0
        for f in pen:
            f.where = "loose"
            f.riled = True
            if CALM:
                f.fright = min(f.fright, f.nerve // 2)  # it has seen the bars give: calm again, at half its nerve
                if BRAVER:
                    f.nerve = math.ceil(f.nerve * BRAVER)  # and braver for it
    elif pen and (payload == "shut" or locked):
        k = len(pen)
        stat(s, "shuts")
        s.stats.setdefault("haul_sizes", []).append(k)
        if locked:
            stat(s, "hundred_locks")
            if holds(s) < need:
                stat(s, "locks_past_bars")
        for f in pen:
            f.where = "caught"
        work(s, need)
        s.haul += k * k
        s.total += k
        s.bars = 0  # the bars go down the stair with the cell; the days and the pot stay
    elif pen:
        stat(s, "holds")
    # the risk module: each dare due now is judged on what the defining module said at each turn end since it was taken
    keep = []
    for d in s.dares:
        if d["due"] != s.turn:
            keep.append(d)
        elif s.total - d["since"] >= d["need"]:
            stat(s, "dares_won")
            s.extraDraw += DARE_DRAW
        else:
            stat(s, "dares_lost")
            s.forfeits.append((s.turn + 1, d["forfeit"]))
    s.dares = keep
    if s.hand:
        stat(s, "turns_held_back")
        stat(s, "dares_kept", sum(1 for c in s.hand if CARDS[c].get("dare")))
    stat(s, "turns_played")
    s.disc.extend(s.played)
    s.played = []
    s.disc.extend(s.hand)
    s.hand = []
    if s.lab:
        # the long room: it never empties. As things are shut in, the next ones walk in, and act a turn later.
        while sum(1 for f in s.foes if f.where != "caught") < len(s.wave):
            s.foes.append(newFoe(s.wave[len(s.foes) % len(s.wave)], s.lab))
            s.foes[-1].step = -1
    if all(f.where == "caught" for f in s.foes):
        if not s.lab:
            # a dare still open as the room clears is judged now; a lost one is owed at the next fight's first turn
            for d in s.dares:
                if s.total - d["since"] >= d["need"]:
                    stat(s, "dares_won")
                else:
                    stat(s, "dares_lost")
                    stat(s, "owed", d["forfeit"])
            stat(s, "owed", sum(a for _, a in s.forfeits))
            s.over = "win"
            return
    # 3. the enemy turn: loose things act; things in a pen the door holds lose their move
    for f in s.foes:
        if f.where == "caught":
            continue
        if f.step < 0:  # just in: it acts a turn later (L117)
            f.step = 0
            continue
        hit, times = f.d.intents[f.step % len(f.d.intents)]
        f.step += 1
        if f.where != "loose":
            continue
        h = hit
        if f.fright * 2 >= f.nerve:
            h = math.floor(h * SOFTER)
        if f.riled:
            h = math.ceil(h * RILED)
            f.riled = False
        for _ in range(times):
            s.hp -= max(0, h - s.block)
            s.block = max(0, s.block - h)
    if s.hp <= 0:
        s.over = "loss"
        return
    pen = inPen(s)
    if pen and not s.quiet:
        took = min(s.bars, sum(0 if (SAFE_FREE and f.d.cls == "safe") else RATTLE[f.d.cls] for f in pen))
        s.bars -= took
        s.days += took  # a day is chalked on the door for each bar the rattle takes
        stat(s, "rattle_days", took)
    # 4. the next turn's start: forfeits land (the risk module bills a turn late), then the scarecrow
    s.turn += 1
    s.block = 0
    s.quiet = False
    due = [a for t, a in s.forfeits if t == s.turn]
    s.forfeits = [x for x in s.forfeits if x[0] != s.turn]
    for a in due:
        s.hp -= a
        stat(s, "forfeit_hp", a)
    if s.hp <= 0:
        s.over = "loss"
        return
    if s.lab and s.turn > LAB_TURNS:
        s.over = "lab"
        return
    if s.turn > TURN_CAP:
        s.over = "loss"
        stat(s, "stalled")
        return
    k = len(inPen(s))
    for f in loose(s):
        scare(s, f, k)  # they can see who is in the pen
    if draw_next:
        turnDraw(s, rng)
    s.extraDraw = 0


# ---------------------------------------------------------------------------------------------------------------------
# What a state is worth at a leaf, in health (the modules' `value`, roughly)

def comingHit(f):
    if f.step < 0:
        return 0
    hit, times = f.d.intents[f.step % len(f.d.intents)]
    h = math.floor(hit * SOFTER) if f.fright * 2 >= f.nerve else hit
    return h * times


def value(s: S) -> float:
    if s.over == "win":
        return 10000 + s.hp - s.stats.get("owed", 0)  # a dare lost as the room clears is owed in the next fight
    if s.over == "loss":
        return -10000
    v = s.hp + (40 * s.total if s.lab else 0)  # in the long room a catch always beats waiting
    pd, pp, ph, pe = s.price
    for f in s.foes:
        w = 4 + 0.5 * f.nerve + 0.8 * f.strain
        if f.where == "caught":
            v += w
        elif f.where == "pen":
            v += 0.7 * w + pe
        else:
            v += 0.45 * w * min(1.0, (f.fright + s.pot) / f.nerve) - 0.35 * comingHit(f)
    pen = inPen(s)
    broken = bolters(s)  # they run in at the next press whatever he plays
    need = strainOf(pen) + strainOf(broken)
    have = holds(s)
    locked = VARIANT == "given" and s.days >= HUNDRED
    # bars are worth what they will hold: all of what is in or running in, and a share of what is on its way
    soon = sum(f.strain * min(1.0, (f.fright + s.pot) / f.nerve) ** 2 for f in loose(s) if f not in broken)
    v += 0.5 * min(have, need + 6) + 0.2 * min(max(0, have - need - 6), soon + 6)
    if have < need and not locked:
        v -= 6 + 0.4 * (need - have) + (3 * len(pen) if broken else 0)
    top = max([f.nerve for f in s.foes if f.where == "loose"] + [0])
    v += (0.05 + pd) * min(s.days, HUNDRED) + (0.08 + pp) * min(s.pot, top) + ph * min(s.hype, 30)
    v += (3 if s.mega else 0) + (3 if s.echo else 0)
    for d in s.dares:  # an open dare: its forfeit, less as the catch it asks for comes near; a dare as good as won, its draw
        got = s.total - d["since"] + (len(pen) + len(broken) if have >= need else 0)
        left = d["due"] - s.turn + 1  # presses left before it is judged (this leaf is a turn's start)
        if got >= d["need"]:
            v += DARE_WIN - 0.1 * d["forfeit"]
        elif left <= 0:
            v -= d["forfeit"]
        else:
            v -= d["forfeit"] * (DARE_NEAR if got + 1 >= d["need"] else DARE_FAR)
    v -= sum(a for _, a in s.forfeits)
    return v


def midValue(s: S) -> float:
    incoming = sum(comingHit(f) for f in loose(s) if f.fright + s.pot < f.nerve)
    return value(s) + 0.6 * min(s.block, incoming)


# ---------------------------------------------------------------------------------------------------------------------
# Players

PAYLOADS = ("hold", "shut")


def blind(s: S, rng) -> S:
    t = s.copy()
    rng.shuffle(t.draw)
    return t


def ended(s: S, payload):
    t = s.copy()
    endTurn(t, payload, None, draw_next=False)
    return t


def randomTurn(s, rng):
    played = []
    while True:
        plays = legalPlays(s)
        if not plays or rng.random() < 0.15:
            break
        i, j = rng.choice(plays)
        played.append((s.hand[i], j))
        play(s, i, j)
    return played, rng.choice(PAYLOADS)


def greedyTurn(s, rng):
    """One ply: the card that most raises the reading of the state as it stands, until none does; then the better door."""
    played = []
    while True:
        base = midValue(s)
        best, bestV = None, base + 0.01
        for i, j in legalPlays(s):
            t = blind(s, rng)
            play(t, i, j)
            v = midValue(t)
            if v > bestV:
                best, bestV = (i, j), v
        if best is None:
            break
        played.append((s.hand[best[0]], best[1]))
        play(s, *best)
    return played, max(PAYLOADS, key=lambda p: value(ended(s, p)))


def allInTurn(s, rng):
    """Plays every card, each at the loose thing nearest its nerve, then the better door: the player who never keeps
    quiet (draft-3's greedy)."""
    played = []
    while s.hand:
        name = s.hand[0]
        j = None
        if name == "Blank":
            s.played.append(s.hand.pop(0))
            continue
        if CARDS[name].get("t") == "foe":
            c = [(f.nerve - f.fright, j) for j, f in enumerate(s.foes) if f.where == "loose"]
            if not c:
                s.played.append(s.hand.pop(0))
                continue
            j = min(c)[1]
        played.append((name, j))
        play(s, 0, j)
    return played, max(PAYLOADS, key=lambda p: value(ended(s, p)))


def key(s):
    return (tuple(sorted(s.hand)), s.block, s.bars, s.days, s.pot, s.hype, s.mega, s.echo, s.quiet,
            tuple((f.fright, f.where) for f in s.foes), len(s.dares))


def searchOnce(s, rng, beam=24):
    """A beam over the turn's plays; every node is also ended on each payload and read at the next turn's start. A
    card that draws ends a line (what it draws is unknown); if the best line ends on one, the turn is searched again."""
    best = (-1e18, [], "hold", False)
    frontier = [(blind(s, rng), [])]
    seen = set()
    for _ in range(max(9, len(s.hand) + 1)):
        nxt = []
        for node, path in frontier:
            for p in PAYLOADS:
                v = value(ended(node, p))
                if v > best[0]:
                    best = (v, path, p, False)
            for i, j in legalPlays(node):
                name = node.hand[i]
                t = node.copy()
                if name in DRAWS:
                    n0 = len(t.hand)
                    play(t, i, j)
                    v = max(value(ended(t, p)) for p in PAYLOADS) + 4 * (len(t.hand) - n0 + 1)
                    if v > best[0]:
                        best = (v, path + [(name, j)], "hold", True)
                    continue
                play(t, i, j)
                k = key(t)
                if k not in seen:
                    seen.add(k)
                    nxt.append((t, path + [(name, j)]))
        nxt.sort(key=lambda n: -midValue(n[0]))
        frontier = nxt[:beam]
        if not frontier:
            break
    return best[1], best[2], best[3]


def searchTurn(s, rng, beam=24):
    played = []
    while True:
        path, payload, again = searchOnce(s, rng, beam)
        for name, j in path:
            play(s, s.hand.index(name), j)
        played += path
        if not again:
            return played, payload


PLAYERS = {"random": randomTurn, "allin": allInTurn, "greedy": greedyTurn, "search": searchTurn}


# ---------------------------------------------------------------------------------------------------------------------
# A fight, an act, and the long room

def priceOf(deck):
    n = lambda names: sum(deck.count(c) for c in names)
    return (0.08 * n(["Jump Cut", "Day One Hundred"]), 0.12 * n(["Raise the Stakes", "You Haven't Heard the Prize!"]),
            0.5 * n(["Megaphone", "The Unboxing", "Crowd Barrier"]),
            2.0 * n(["Everybody Back In", "Squeeze In", "Head Count"]) + (1.0 * n(["A Week Goes By", "Tally", "Jump Cut"]) if DAYS_HELD else 0))


def fight(deck, kinds, player, seed, log=None, scale=0.0, hp=None, owed=0):
    rng = random.Random(seed)
    d = list(deck)
    rng.shuffle(d)
    hp0 = round((hp if hp is not None else BEAST_HP) * (scale if scale else 1))
    s = S(hp0, [], d, [], [newFoe(k, scale or 1.0) for k in kinds])
    s.lab = scale
    s.wave = tuple(kinds)
    s.price = priceOf(deck)
    s.hand_n = drawOf(len(deck))
    s.rs = random.Random(seed * 13 + 5)
    if owed:
        s.forfeits.append((2, owed))  # a dare lost as the last room cleared: its forfeit lands in this fight
    drawN(s, s.hand_n, rng)  # the first hand: half of the freshly shuffled deck
    # the opening hand holds a quiet Block card when the deck has one (the first turn's hits, BRIEF 5.24)
    if not any(c in QUIET_BLOCK for c in s.hand):
        idx = [i for i, c in enumerate(s.draw) if c in QUIET_BLOCK]
        if idx:
            j = idx[-1]
            s.hand[-1], s.draw[j] = s.draw[j], s.hand[-1]
    prng = random.Random(seed * 7 + 1)
    turn = PLAYERS[player]
    while s.over is None:
        if log is not None:
            log.append(describe(s))
        played, payload = turn(s, prng)
        if log is not None:
            names = [n + ("" if j is None else f" on {s.foes[j].d.kind} {j + 1}") for n, j in played]
            bolt = bolters(s)
            log.append(f"  plays: {', '.join(names) if names else 'nothing'}; keeps: {', '.join(s.hand) if s.hand else 'nothing'}")
            log.append(f"  ends the turn on '{payload}'. Bolting in: {[f.d.kind for f in bolt] or 'none'}. "
                       f"The pen then holds {[f.d.kind for f in inPen(s) + bolt] or 'nobody'}, needing {strainOf(inPen(s) + bolt)} bars; "
                       f"it has {holds(s)}. Days {s.days}, pot {s.pot}, Hype {s.hype}")
        endTurn(s, payload, rng)
    s.stats.update(turns=s.turn, hp_lost=hp0 - max(0, s.hp), hp=max(0, s.hp), won=s.over == "win", haul=s.haul)
    if log is not None:
        log.append(f"  => {s.over} on turn {s.turn}, health {max(0, s.hp)} of {hp0}; haul {s.haul}")
    return s.stats


def describe(s):
    foes = "; ".join(f"{f.d.kind} {i + 1} ({f.d.cls}): {f.where}, fright {f.fright}/{f.nerve}, strain {f.strain}, intends {f.d.intents[max(0, f.step) % len(f.d.intents)]}"
                     for i, f in enumerate(s.foes) if f.where != "caught")
    return (f"turn {s.turn}: health {s.hp}, hand: {', '.join(s.hand)}\n"
            f"  pen: bars {s.bars}, days {s.days}, pot {s.pot}, in it: {[f.d.kind for f in inPen(s)] or 'nobody'}\n  {foes}")


def act(deck, player, seed):
    """An act's fights in order with health carried, a rest before the boss. Returns the fights cleared and the health left."""
    hp, cleared, owed = BEAST_HP, 0, 0
    rows = []
    for n, f in enumerate(ACT):
        if f == "REST":
            hp = min(BEAST_HP, hp + round(REST * BEAST_HP))
            continue
        r = fight(deck, FIGHTS[f], player, seed + 31 * n, hp=hp, owed=owed)
        rows.append(r)
        if not r["won"]:
            return {"cleared": cleared, "won": False, "hp": 0, "rows": rows}
        cleared += 1
        hp = r["hp"]
        owed = r.get("owed", 0)
    return {"cleared": cleared, "won": True, "hp": hp, "rows": rows}


def target(name):
    """A target's value, read where it lives (yard/harness/targets.ts, by YARD_TARGETS). No number of a target is kept here:
    without the file this stops."""
    here = os.environ.get("YARD_TARGETS")
    if not here or not os.path.exists(here):
        raise SystemExit("set YARD_TARGETS to yard/harness/targets.ts: the measure's shape and line are read there")
    m = re.search(r'"' + re.escape(name) + r'":\s*\{.*?value:\s*(\[[^\]]*\]|[0-9.]+)', open(here).read(), re.S)
    if not m:
        raise SystemExit(f"no target {name} in {here}")
    return json.loads(m.group(1))


LAB_WAVE = ["moth", "hands", "guard", "chair"]
CROWD_WAVE = ["moth", "chair", "moth", "chair", "moth", "chair", "moth", "chair"]  # a room that holds a crowd: the gate's queue
LAB_SCALE = float(target("routes.stress"))   # the measure's fights have every enemy's health, and the player's, times this
WINDOWS = target("routes.windows")           # the measure's early and late windows, turns from 1
EARLY = list(range(WINDOWS[0], WINDOWS[1] + 1))
LATE = list(range(WINDOWS[2], WINDOWS[3] + 1))
LAB_TURNS = WINDOWS[3]


def lab(deck, seed, wave=None):
    return fight(deck, wave or LAB_WAVE, "search", seed, scale=LAB_SCALE)


# ---------------------------------------------------------------------------------------------------------------------
# Readings

def summarize(rows):
    n = len(rows)
    won = [r for r in rows if r["won"]]
    shuts = sum(r.get("shuts", 0) for r in rows)
    hold = sum(r.get("holds", 0) for r in rows)
    sizes = [k for r in rows for k in r.get("haul_sizes", [])]
    tp = sum(r.get("turns_played", 0) for r in rows)
    return {
        "fights": n, "won": len(won), "win_rate": round(len(won) / n, 3),
        "hp_lost_won": round(statistics.mean(r["hp_lost"] for r in won), 1) if won else None,
        "turns_won": round(statistics.mean(r["turns"] for r in won), 2) if won else None,
        "hold_share": round(hold / (hold + shuts), 3) if hold + shuts else None,
        "held_back_share": round(sum(r.get("turns_held_back", 0) for r in rows) / tp, 3) if tp else None,
        "things_a_shut": round(statistics.mean(sizes), 2) if sizes else None,
        "haul": round(statistics.mean(r.get("haul", 0) for r in rows), 2),
        "bursts": sum(r.get("bursts", 0) for r in rows),
        "fights_burst_twice": sum(1 for r in rows if r.get("bursts", 0) >= 2),
        "press2": sum(r.get("press2", 0) for r in rows),
        "hundred_locks": sum(r.get("hundred_locks", 0) for r in rows),
        "fights_locked": sum(1 for r in rows if r.get("hundred_locks", 0)),
        "locks_past_bars": sum(r.get("locks_past_bars", 0) for r in rows),
        "rattle_days": sum(r.get("rattle_days", 0) for r in rows),
        "dares": sum(r.get("dares", 0) for r in rows), "dares_won": sum(r.get("dares_won", 0) for r in rows),
        "fights_dared": sum(1 for r in rows if r.get("dares", 0)),
        "dares_kept": sum(r.get("dares_kept", 0) for r in rows),
        "forfeit_hp": sum(r.get("forfeit_hp", 0) for r in rows) + sum(r.get("owed", 0) for r in rows),
    }


def reads(rows, cards):
    out = {}
    for c in cards:
        vals = sorted(v for r in rows for v in r.get("reads", {}).get(c, []))
        out[c] = {"plays": len(vals), "mean": round(statistics.mean(vals), 1) if vals else None,
                  "p90": vals[int(0.9 * (len(vals) - 1))] if vals else None}
    return out


def meanWork(rows, turns):
    vals = [sum(r.get("work", {}).get(t, 0) for t in turns) / len(turns) for r in rows]
    return statistics.mean(vals), vals


def interval(vals, base, n=400):
    br = random.Random(1)
    boot = sorted(statistics.mean(br.choice(vals) for _ in vals) / base for _ in range(n))
    return [round(boot[int(0.05 * n)], 2), round(boot[int(0.95 * n) - 1], 2)]


def routesLine():
    """`routes.line`, read where it lives."""
    return target("routes.line")


def main():
    global VARIANT, ECHO_COUNT, SAFE_FREE, MEGA_ANY, CALM, DRAW_RULE, DAYS_HELD, POT_SPENT
    ap = argparse.ArgumentParser()
    ap.add_argument("--pool", default="dev")
    ap.add_argument("--seeds", type=int, default=40)
    ap.add_argument("--out", default=None)
    ap.add_argument("--example", default=None)
    ap.add_argument("--deck", default="starter")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--variant", default="given")
    ap.add_argument("--echo", default="pen")
    ap.add_argument("--mega-any", action="store_true")
    ap.add_argument("--no-calm", action="store_true")
    ap.add_argument("--strain", type=float, default=1.0, help="every thing's strain times this (fork 3)")
    ap.add_argument("--safe-free", action="store_true")
    ap.add_argument("--pot-stays", action="store_true", help="round 1's pot: it counts whole toward every nerve and nothing takes it")
    ap.add_argument("--days-free", action="store_true", help="round 1's day cards: they chalk days on an empty pen too")
    ap.add_argument("--draw", default="half", help="half: the deck in two turns, never fewer than five; five: round 1's hand; ceil: half the deck every turn")
    ap.add_argument("--size", type=float, default=1.0, help="every thing's nerve and strain times this (fork 3's second axis)")
    ap.add_argument("--only", default="players,acts,routes,dare,grown,finds,crowd")
    ap.add_argument("--decks", default="", help="grown only: the decks whose name holds one of these words, comma apart (the starter's always)")
    a = ap.parse_args()
    VARIANT, ECHO_COUNT, SAFE_FREE, MEGA_ANY, CALM, DRAW_RULE = a.variant, a.echo, a.safe_free, a.mega_any, not a.no_calm, a.draw
    DAYS_HELD = not a.days_free
    POT_SPENT = not a.pot_stays
    if a.size != 1.0:
        for k, d in list(FOES.items()):
            FOES[k] = FoeDef(d.kind, max(1, round(d.nerve * a.size)), max(1, round(d.strain * a.size)), d.cls, d.intents)
    if a.strain != 1.0:
        for k, d in list(FOES.items()):
            FOES[k] = FoeDef(d.kind, d.nerve, max(1, round(d.strain * a.strain)), d.cls, d.intents)
    seeds = seedsOf(a.pool, a.seeds)
    decks = {"starter": STARTER, **{r: STARTER + spec["scalers"] + spec["partners"] for r, spec in ROUTES.items()}}

    if a.example:
        log = []
        fight(decks[a.deck] if a.deck in decks else STARTER + a.deck.split(","), FIGHTS[a.example], "search", seedsOf(a.pool, a.seed + 1)[-1], log)
        print("\n".join(log))
        return

    only = set(a.only.split(","))
    out = {"variant": VARIANT, "echo": ECHO_COUNT, "safe_free": SAFE_FREE, "mega_any": MEGA_ANY, "calm": CALM, "strain": a.strain, "draw": DRAW_RULE, "days_held": DAYS_HELD, "pot_spent": POT_SPENT, "size": a.size, "pool": a.pool, "seeds": a.seeds, "population": {}}

    if "players" in only:
        table = {}
        for dn, deck in decks.items():
            for p in PLAYERS:
                byF = {f: [fight(deck, kinds, p, s) for s in seeds] for f, kinds in FIGHTS.items()}
                allRows = [r for rows in byF.values() for r in rows]
                byK = {k: [r for f, rows in byF.items() if KIND[f] == k for r in rows] for k in ("plain", "hard", "boss")}
                table.setdefault(dn, {})[p] = {"all": summarize(allRows), **{k: summarize(rows) for k, rows in byK.items()}}
        out["players"] = table
        out["population"]["players"] = (f"{len(decks)} decks (the starter, and the starter with each route's scalers and partners) x {len(PLAYERS)} players x "
                                        f"{len(FIGHTS)} fights x {a.seeds} {a.pool} seeds, each fight from full health; every player meets the same fights and shuffles")

    if "acts" in only:
        n = max(10, a.seeds // 2)
        table = {}
        finds = [c for c in POOL if CARDS[c]["route"] != "dare"]
        ar = random.Random(5)
        actDecks = {**{dn: [deck] for dn, deck in decks.items()},
                    **{f"{r} + 2 Take Cover": [STARTER + spec["scalers"] + spec["partners"] + ["Take Cover", "Take Cover"]] for r, spec in ROUTES.items()},
                    "starter + 7 random finds": [STARTER + [ar.choice(finds) for _ in range(7)] for _ in range(8)]}
        for dn, ds in actDecks.items():
            for p in PLAYERS:
                per = n if len(ds) == 1 else max(3, n // len(ds) * 2)
                runs = [act(deck, p, s) for deck in ds for s in seeds[:per]]
                table.setdefault(dn, {})[p] = {
                    "runs": len(runs), "acts_cleared": sum(1 for r in runs if r["won"]), "fights_cleared": round(statistics.mean(r["cleared"] for r in runs), 2),
                    "hp_left_cleared": round(statistics.mean(r["hp"] for r in runs if r["won"]), 1) if any(r["won"] for r in runs) else None,
                    "held_back_share": summarize([x for r in runs for x in r["rows"]])["held_back_share"],
                    "hold_share": summarize([x for r in runs for x in r["rows"]])["hold_share"],
                    "bursts_a_fight": round(sum(x.get("bursts", 0) for r in runs for x in r["rows"]) / max(1, sum(len(r["rows"]) for r in runs)), 2),
                }
        out["acts"] = table
        out["population"]["acts"] = f"the act in order ({', '.join(ACT)}), health carried, a rest of {REST} of full health before the boss; {n} {a.pool} seeds a deck a player"

    def routesIn(wave, name):
        filler = ["Surprise!", "Put Up Bars", "Duck", "Found You!"]
        poolRng = random.Random(99)
        base = [lab(STARTER, s + 5, wave) for s in seeds]
        bEarly, _ = meanWork(base, EARLY)
        bLate, bVals = meanWork(base, LATE)
        rr = {"line": routesLine(), "base": {"early": round(bEarly, 1), "late": round(bLate, 1), "growth": round(bLate / bEarly, 2), "growth_90": interval(bVals, bEarly)}}
        plain = [lab(STARTER + PLAIN7, s + 6, wave) for s in seeds]
        pLate, pVals = meanWork(plain, LATE)
        rr["plain"] = {"deck": PLAIN7, "early": round(meanWork(plain, EARLY)[0], 1), "late": round(pLate, 1), "growth": round(pLate / bEarly, 2), "growth_90": interval(pVals, bEarly)}
        for r, spec in ROUTES.items():
            others = [c for c in POOL if c not in spec["scalers"] and CARDS[c]["route"] != "dare"]
            arms = {"bare": [STARTER + spec["scalers"]], "alone": [STARTER + spec["scalers"] + filler], "partners": [STARTER + spec["scalers"] + spec["partners"]],
                    "no_scaler": [STARTER + spec["partners"] + filler[:len(spec["scalers"])]],
                    "random": [STARTER + spec["scalers"] + [poolRng.choice(others) for _ in range(4)] for _ in range(8)]}
            rr[r] = {}
            for arm, decksOf in arms.items():
                per = a.seeds if arm != "random" else max(3, a.seeds // len(decksOf))
                rows = [lab(deck, s + 6, wave) for deck in decksOf for s in seeds[:per]]
                late, vals = meanWork(rows, LATE)
                early, _ = meanWork(rows, EARLY)
                held = [k for x in rows for k in x.get("haul_sizes", [])]
                rr[r][arm] = {"runs": len(rows), "early": round(early, 1), "late": round(late, 1),
                              "growth": round(late / bEarly, 2), "growth_90": interval(vals, bEarly), "against_plain": round(late / pLate, 2),
                              "bursts_a_run": round(sum(x.get("bursts", 0) for x in rows) / len(rows), 2),
                              "things_a_shut": round(statistics.mean(held), 2) if held else None,
                              "locks_a_run": round(sum(x.get("hundred_locks", 0) for x in rows) / len(rows), 2),
                              "reads": reads(rows, sorted(set(spec["scalers"])))}
                if arm == "random":
                    rr[r][arm]["decks"] = [d[len(STARTER) + len(spec["scalers"]):] for d in decksOf]
        out["population"][name] = (f"a long room (the measure's shape, `routes.stress` and `routes.windows` read from targets.ts): {list(wave)} kept full, at {LAB_SCALE}x nerve (strain as written), the Beast at {LAB_SCALE}x health, "
                                   f"{LAB_TURNS} turns, the search player. Base: the starter, {a.seeds} runs. Alone (scalers + plain cards), "
                                   f"partners, and the partners without the scalers: {a.seeds} runs each; random: 8 decks of 4 cards drawn from the "
                                   f"whole pool but the scalers (a partner can be drawn), {max(3, a.seeds // 8)} runs each. "
                                   f"Growth: work (Fright landed under a nerve, the pot's share as a thing bolts, and strain shut in) a turn over the late window against the base's over the early window; "
                                   f"90% intervals by resampling runs")
        return rr

    if "routes" in only:
        out["routes"] = routesIn(LAB_WAVE, "routes")

    if "crowd" in only:
        out["crowd"] = routesIn(CROWD_WAVE, "crowd")

    if "grown" in only:
        base = dict(FOES)
        gdecks = {"starter": STARTER, "starter + 2 Take Cover": STARTER + ["Take Cover", "Take Cover"]}
        for r, spec in ROUTES.items():
            gdecks[r] = STARTER + spec["scalers"] + spec["partners"]
            gdecks[r + " + 2 Take Cover"] = gdecks[r] + ["Take Cover", "Take Cover"]
        if a.decks:
            gdecks = {dn: d for dn, d in gdecks.items() if dn.startswith("starter") or any(w in dn for w in a.decks.split(","))}
        fights = {**FIGHTS, "queue": QUEUE}
        out["grown"] = {}
        for label, (k, hk) in GROWN.items():
            for n, d in base.items():
                FOES[n] = FoeDef(d.kind, round(d.nerve * k), round(d.strain * k), d.cls, tuple((math.ceil(h * hk), t) for h, t in d.intents))
            for dn, deck in gdecks.items():
                byF = {f: [fight(deck, kinds, "search", s) for s in seeds] for f, kinds in fights.items()}
                eight = [r for f, rows in byF.items() if f != "queue" for r in rows]
                hard = byF["eyes"] + byF["monitor"]
                others = {p: summarize([fight(deck, kinds, p, s) for f, kinds in FIGHTS.items() for s in seeds]) for p in ("allin", "greedy")}
                out["grown"].setdefault(label, {})[dn] = {
                    "all": summarize(eight), "hard": summarize(hard), "boss": summarize(byF["boss"]), "queue": summarize(byF["queue"]),
                    "allin": {"win_rate": others["allin"]["win_rate"], "bursts": others["allin"]["bursts"]},
                    "greedy": {"win_rate": others["greedy"]["win_rate"], "bursts": others["greedy"]["bursts"]},
                    "queue_reads": reads(byF["queue"], ["Everybody Back In", "Squeeze In", "Head Count", "Mixed Company"]),
                    "boss_reads": reads(byF["boss"], ["Jump Cut", "Day One Hundred", "Raise the Stakes", "The Unboxing", "Megaphone"])}
        FOES.update(base)
        out["population"]["grown"] = (f"the eight fights and a queue of six ({QUEUE}), each from full health, the search player, {a.seeds} {a.pool} seeds a fight a deck; "
                                      f"every thing's nerve and strain times the first number and its hits times the second: {GROWN}. "
                                      f"Decks: the starter, each route's, and each with two Take Cover")

    if "finds" in only:
        base = dict(FOES)
        n = max(10, a.seeds // 2)
        finds = [c for c in POOL if CARDS[c]["route"] != "dare"]
        fr = random.Random(7)
        out["finds"] = {}
        for label in ("act 1", "act 2"):
            k, hk = GROWN[label]
            for nme, d in base.items():
                FOES[nme] = FoeDef(d.kind, round(d.nerve * k), round(d.strain * k), d.cls, tuple((math.ceil(h * hk), t) for h, t in d.intents))

            def runsOf(deck):
                runs = [act(deck, "search", s) for s in seeds[:n]]
                return {"runs": len(runs), "acts_cleared": sum(1 for r in runs if r["won"]), "fights_cleared": round(statistics.mean(r["cleared"] for r in runs), 2),
                        "hp_left": round(statistics.mean(r["hp"] for r in runs), 1)}
            st = runsOf(STARTER)
            one = {c: runsOf(STARTER + [c]) for c in finds}
            noWorse = [c for c, r in one.items() if r["fights_cleared"] >= st["fights_cleared"] - 0.25]
            several = {}
            for m in (2, 4, 7):
                decksM = [STARTER + [fr.choice(finds) for _ in range(m)] for _ in range(8)]
                runs = [act(deck, "search", s) for deck in decksM for s in seeds[:max(3, n // 4)]]
                several[str(m)] = {"runs": len(runs), "acts_cleared": sum(1 for r in runs if r["won"]), "fights_cleared": round(statistics.mean(r["cleared"] for r in runs), 2),
                                   "hp_left": round(statistics.mean(r["hp"] for r in runs), 1)}
            blanks = {str(m): runsOf(STARTER + ["Blank"] * m) for m in (1, 2, 4, 7)}
            out["finds"][label] = {"starter": st, "blanks": blanks, "one_find": one, "no_worse": len(noWorse), "of": len(finds),
                                   "worse": sorted(c for c in finds if c not in noWorse), "random_finds": several}
        FOES.update(base)
        out["population"]["finds"] = (f"the act in order with health carried, the search player, {n} {a.pool} seeds: the starter, the starter with each one of the pool's {len(finds)} cards (dares apart), "
                                      f"the starter with 1, 2, 4 and 7 cards that do nothing (size alone), "
                                      f"and the starter with 2, 4 and 7 finds drawn at random (8 decks each, {max(3, n // 4)} seeds a deck), at Act 1's and Act 2's sizes. "
                                      f"No worse: within a quarter of a fight of the starter's fights cleared")

    if "dare" in only:
        arms = {"dares": STARTER + ["Last to Leave", "Last to Leave", "I Bet I Can", "Found You!"],
                "the same cards with no bet": STARTER + ["Last to Leave (no bet)", "Last to Leave (no bet)", "I Bet I Can (no bet)", "Found You!"],
                "plain finds in their slots": STARTER + ["Hold the Door", "Hold the Door", "Lights Out", "Found You!"]}
        out["dare"] = {}
        for an, deck in arms.items():
            for p in ("greedy", "search"):
                rows = [fight(deck, kinds, p, s + 9) for kinds in FIGHTS.values() for s in seeds]
                runs = [act(deck, p, s) for s in seeds[:max(10, a.seeds // 2)]]
                out["dare"].setdefault(an, {})[p] = {**summarize(rows), "acts_cleared": sum(1 for r in runs if r["won"]), "act_runs": len(runs),
                                                     "act_fights": round(statistics.mean(r["cleared"] for r in runs), 2)}
        # what a won dare's two cards are worth (draft-1's pay): dares that bill nothing, paying nothing and paying two cards
        global FORFEIT, FORFEIT_STEP, DARE_DRAW, DARE_WIN, DARE_NEAR, DARE_FAR
        keep = (FORFEIT, FORFEIT_STEP, DARE_DRAW, DARE_WIN, DARE_NEAR, DARE_FAR)
        FORFEIT, FORFEIT_STEP, DARE_WIN, DARE_NEAR, DARE_FAR = 0, 0, 0, 0, 0
        for label, n in (("free dares that pay nothing", 0), ("free dares that pay two cards", 2)):
            DARE_DRAW = n
            rows = [fight(arms["dares"], kinds, "search", s + 9) for kinds in FIGHTS.values() for s in seeds]
            out["dare"].setdefault(label, {})["search"] = {**summarize(rows), "acts_cleared": None, "act_runs": None, "act_fights": None}
        FORFEIT, FORFEIT_STEP, DARE_DRAW, DARE_WIN, DARE_NEAR, DARE_FAR = keep
        out["population"]["dare"] = (f"the starter + 2 Last to Leave + I Bet I Can + Found You!; the same cards with no bet; plain finds in the same slots "
                                     f"(2 Hold the Door, Lights Out); greedy and search; {len(FIGHTS)} fights x {a.seeds} seeds, and the act on {max(10, a.seeds // 2)}")

    text = json.dumps(out, indent=1)
    if a.out:
        with open(a.out, "w") as fh:
            fh.write(text)
    else:
        print(text)


if __name__ == "__main__":
    main()
