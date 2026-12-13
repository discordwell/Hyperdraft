"""The synthesis's throwaway simulation of the cage (beast T3 r4), grown from draft-2's sim.py. A model of
docs/yard/beast/mechanic/synthesis.md, not the game.

    python3 -B sim.py players  --pool dev --seeds 20          the starter: random, plays-everything, greedy, search
    python3 -B sim.py decks    --pool dev --seeds 20 --act 2  plain and route decks of one size at an act's size
    python3 -B sim.py routes   --pool dev --seeds 12          each scaler alone, with partners, among random cards (long room)
    python3 -B sim.py slow     --pool dev --seeds 20          the safest slow line beside the search
    python3 -B sim.py example  --seed 3                       the example fight, turn by turn

Seeds are the yard's dev and confirm pools (packages/sim/src/seeds.ts: base + i * 7 + 3); never the frozen pool.
    python3 -B sim.py finds    --pool dev --seeds 20          the starter and one card, beside a card that does nothing
    python3 -B sim.py draws    --pool dev --seeds 20          a card that draws, once and twice (L26)
    python3 -B sim.py variants --pool dev --seeds 20 --acts 1 one rule arm, set by the switches below

Switches (environment), each a rule tried the other way: HOLD=0 no held door; HOLDX=1 the door at 1 health a bar;
CORNER=riled|bite|both what a burst leaves and whether a half-frightened thing bites harder; LEFTOVER=need|1 what a
cell takes of the bars; PANIC=0; HYPE_RULE=aimed|loud a rule that reads Hype; WMUL=1 the heavier push; HAND=half.
HOLDK is the pilot's gate on a held door (it is no rule): the leaf sees one turn, so it holds only when the door costs
no more than HOLDK times the hits a burst would leave.
One process, no pool. Every number is a draft's.
"""
from __future__ import annotations

import json
import math
import os
import random
import re
import statistics
import sys

POOL_BASE = {"dev": 1_000_000, "confirm": 2_000_000}


def seedsOf(pool, n):
    return [POOL_BASE[pool] + i * 7 + 3 for i in range(n)]


def env(name, default):
    v = os.environ.get(name)
    return default if v is None else type(default)(int(v) if isinstance(default, (bool, int)) else v)


# ---------------------------------------------------------------------------------------------------------------- rules
HP = 70
CORNER = os.environ.get("CORNER", "burst")  # burst: a burst leaves a thing Cornered (half again, stacking, until caged);
#                                             bite: draft-2's (half its nerve, grows a turn, and Riled once); both; riled: one hit
CORNERED = CORNER in ("bite", "both")
HAND = os.environ.get("HAND", "5")            # "5": five a turn; "half": half the deck
HOLD = bool(int(os.environ.get("HOLD", "1")))  # he may hold the door on a short cage, paying the shortfall in health
HYPE_RULE = os.environ.get("HYPE_RULE", "none")  # aimed: every aimed scare frightens by his Hype more; loud: every loud card
#                                                   is louder by it (draft-3); none
ECHO = os.environ.get("ECHO", "all")          # Everybody Back In frightens: all loose things, or the spooked ones only
ECHO_DIV = int(os.environ.get("ECHO_DIV", "4"))
HOLDX = float(os.environ.get("HOLDX", "2"))  # health for each bar short
CARELESS_HOLD = int(os.environ.get("CARELESS_HOLD", "7"))  # the careless player holds the door when it costs this or less
LEFTOVER = os.environ.get("LEFTOVER", "0")   # 0: a cell takes every bar; need: only the push; 1: bars stay whole
SHAKEN = bool(int(os.environ.get("SHAKEN", "0")))       # v0.5's rule, for comparison: half nerve hits a quarter softer
PANIC = bool(int(os.environ.get("PANIC", "1")))         # a point of Fright past the nerve is a point of push
BITE = {"safe": 1, "euclid": 1, "keter": 2}  # Cornered: what a loose thing at half its nerve or more adds to its hits each turn
RATTLE_SPENDS = bool(int(os.environ.get("RATTLE_SPENDS", "1")))  # Rattle the Cage takes down the bars it shakes
RILED = 1.5
TURN_CAP = 60  # the rules have none; a fight not over by this turn is reported as run to the cap and counted lost


WMUL = float(os.environ.get("WMUL", "0.6"))  # every push times this
KGROW = int(os.environ.get("KGROW", "0"))  # a Keter of a Hard room hits this much harder each move
BGROW = int(os.environ.get("BGROW", "1"))  # the Counting Man counts: each move hits this much harder than the last


class Foe:
    __slots__ = ("name", "nerve", "weight", "cls", "moves", "grow")

    def __init__(self, name, nerve, weight, cls, moves, grow=0):
        self.name, self.nerve, self.weight, self.cls, self.moves, self.grow = name, nerve, weight, cls, moves, grow


# Act 1's things: nerve, weight (what it pushes the bars with), class, moves as (hit, times). v0.5's numbers, hits as
# v0.5's less a fifth (no Shaken softens them here; Cornered adds).
FOES = {
    "moth": Foe("moth", 8, 6, "safe", ((4, 1), (6, 1))),
    "chair": Foe("chair", 8, 5, "safe", ((5, 1), (5, 1))),
    "guard": Foe("guard", 14, 8, "euclid", ((6, 1), (9, 1))),
    "hands": Foe("hands", 10, 7, "euclid", ((3, 2), (7, 1))),
    "rats": Foe("rats", 19, 11, "euclid", ((3, 3), (5, 1))),
    "eyes": Foe("eyes", 29, 18, "keter", ((8, 1), (5, 1), (11, 1)), KGROW),
    "monitor": Foe("monitor", 34, 21, "keter", ((11, 1), (6, 1), (14, 1)), KGROW),
    "counting": Foe("counting", 68, 38, "keter", ((6, 1), (8, 1), (4, 2), (14, 1)), BGROW),  # he counts: each move hits harder
}
FIGHTS = {
    "moths": ["moth", "moth", "moth"],
    "chairs": ["chair", "chair", "guard"],
    "drain": ["hands", "hands", "moth"],
    "guards": ["guard", "guard"],
    "rats": ["rats", "moth"],
    "eyes": ["eyes", "moth"],
    "monitor": ["monitor", "guard"],
    "boss": ["counting", "moth", "moth"],
}
ACT = ["moths", "chairs", "drain", "guards", "rats", "eyes", "REST", "boss"]
REST = 0.3
G2 = float(os.environ.get("G2", "2.2")); G3 = float(os.environ.get("G3", "2.6"))
GROW = {1: (1.0, 1.0), 2: (G2, 1.15), 3: (G3, 1.3)}  # an act's size: (nerve and weight times, hits times)


# ---------------------------------------------------------------------------------------------------------------- cards
# aimed: the card names one loose thing. loud: Fright on every thing not shut in (loose and in the box) after its act.
def C(**k):
    d = dict(loud=0, aimed=False, fright=0, bars=0, block=0, hype=0, draw=0, calm=False, power=None, sp=None,
             spook=0, star=0, route="", reads=None)
    d.update(k)
    return d


CARDS = {
    # the starter
    "Surprise!": C(loud=1, aimed=True, fright=5, route="starter"),
    "Put Up Bars": C(bars=6, route="starter"),
    "Duck": C(block=5, calm=True, route="starter"),
    "Hello, Everybody!": C(loud=4, route="starter"),
    # plain finds
    "Found You!": C(loud=2, aimed=True, fright=9, route="plain"),
    "Jump Scare": C(loud=3, aimed=True, fright=12, route="plain"),
    "Steel Bars": C(bars=10, route="plain"),
    "Take Cover": C(block=9, route="plain"),
    "Read Me the Rules": C(draw=2, route="plain"),
    "Lights Out": C(loud=5, route="plain"),
    "Lean on It": C(block=5, bars=4, route="plain"),
    "Hold Still": C(bars=4, calm=True, route="plain"),
    "A Prize Nobody Asked For": C(loud=1, aimed=True, sp="prize", route="plain"),
    "Blank": C(route="control"),
    # the crowd: what is in the cage this turn
    "Everybody Back In": C(loud=1, power="echo", route="crowd", reads="things that run in"),
    "Peer Pressure": C(aimed=True, sp="peer", route="crowd", reads="the push in the cage"),
    "Wall of Sound": C(sp="wall", route="volume", reads="Loud played this turn"),
    "Air Horn": C(loud=2, sp="horn", route="volume", reads="Loud played this turn"),
    "Louder!": C(loud=1, sp="louder", route="volume", reads="Loud played this turn"),
    "Encore": C(loud=2, draw=2, route="volume"),
    "Make Some Noise!": C(loud=1, power="amp", route="volume", reads="loud cards played"),
    "Bump in the Night": C(sp="bump", route="crowd"),
    "Squeeze In": C(sp="squeeze", power="used", route="crowd", reads="the push in the cage"),
    "Head Count": C(sp="headcount", route="crowd", reads="things in the cage"),
    "Creepy Mask": C(loud=1, aimed=True, fright=4, spook=1, route="crowd"),
    "Last One In": C(loud=1, aimed=True, sp="lastin", route="crowd"),
    "Mixed Company": C(sp="mixed", route="variety", reads="classes in the cage"),
    # the show: Hype
    "Turn It Up": C(loud=1, hype=3, route="hype"),
    "Hype Man": C(loud=3, hype=5, route="hype"),
    "Wait For It": C(hype=2, block=4, route="hype"),
    "Go Viral": C(loud=1, sp="viral", power="used", route="hype", reads="your Hype"),
    "The Crowd Goes Wild": C(loud=1, power="wild", route="hype"),
    "The Unboxing": C(loud=1, aimed=True, sp="unbox", route="hype", reads="your Hype"),
    "Crowd Barrier": C(loud=1, sp="barrier", route="hype", reads="your Hype"),
    "The Big Reveal": C(sp="reveal", route="hype", reads="your Hype"),
    "Cool Down": C(sp="cooldown", route="hype", reads="your Hype"),
    "Reaction Shot": C(sp="reaction", route="hype", reads="panic in the cage"),
    "Megaphone": C(loud=1, power="mega", route="hype", reads="your Hype"),
    # the build: bars
    "Double Up": C(sp="double", route="build", reads="your bars"),
    "Rattle the Bars": C(sp="rattle", route="build", reads="your bars"),
    "Behind the Bars": C(sp="behind", route="build", reads="your bars"),
    "Scaffolding": C(power="scaffold", bars=4, route="build"),
    "Lean In Hard": C(block=3, bars=7, route="build"),
    "Check the Locks": C(sp="locks", route="build", reads="your bars"),
    # the owner's example
    "A Hundred Days": C(aimed=True, sp="hundred", power="used", route="example"),
    # variety
    "Selfie": C(aimed=True, fright=4, star=1, route="variety"),
    "Never Seen Anything Like It": C(loud=1, aimed=True, sp="statuses", route="variety", reads="statuses on it"),
}
STARTER = ["Surprise!"] * 4 + ["Put Up Bars"] * 3 + ["Duck"] * 2 + ["Hello, Everybody!"]
PLAIN = ["Found You!", "Steel Bars", "Take Cover", "Read Me the Rules", "Lights Out", "Lean on It"]
PLAIN7 = {
    "mix": ["Found You!", "Steel Bars", "Take Cover", "Read Me the Rules", "Lights Out", "Lean on It", "Jump Scare"],
    "draw": ["Found You!", "Found You!", "Steel Bars", "Steel Bars", "Take Cover", "Read Me the Rules", "Read Me the Rules"],
    "fright": ["Found You!", "Found You!", "Jump Scare", "Jump Scare", "Steel Bars", "Steel Bars", "Take Cover"],
    "bars": ["Found You!", "Jump Scare", "Steel Bars", "Steel Bars", "Steel Bars", "Take Cover", "Lean on It"],
}
def _envlist(name, default):
    v = os.environ.get(name)
    return v.split(",") if v else default
ROUTES = {
    "crowd": {"scalers": _envlist("CROWD_SCALERS", ["Everybody Back In", "Peer Pressure", "Head Count"]),
              "partners": _envlist("CROWD_PARTNERS", ["Bump in the Night", "Squeeze In", "Last One In", "Mixed Company"])},
    "volume": {"scalers": _envlist("VOLUME_SCALERS", ["Make Some Noise!", "Air Horn", "Wall of Sound"]),
               "partners": _envlist("VOLUME_PARTNERS", ["Lights Out", "Encore", "Louder!", "Hello, Everybody!"])},
    "hype": {"scalers": _envlist("HYPE_SCALERS", ["Megaphone", "The Unboxing", "Crowd Barrier"]),
             "partners": _envlist("HYPE_PARTNERS", ["Turn It Up", "Hype Man", "Go Viral", "Wait For It"])},
    "build": {"scalers": _envlist("BUILD_SCALERS", ["Rattle the Bars", "Double Up", "Behind the Bars"]),
              "partners": _envlist("BUILD_PARTNERS", ["Scaffolding", "Lean In Hard", "Steel Bars", "Check the Locks"])},
}
POOL = [k for k, v in CARDS.items() if v["route"] not in ("starter", "control", "off", "example")]


def plainDeck(n):
    """The plain deck of n cards: the starter and the plain finds, round and round."""
    d = list(STARTER)
    i = 0
    while len(d) < n:
        d.append((PLAIN + ["Surprise!", "Put Up Bars", "Duck", "Found You!", "Steel Bars", "Take Cover"])[i % 12])
        i += 1
    return d


def plain7(kind):
    return list(STARTER) + PLAIN7[kind]


def grow(d, n):
    """A deck of 17 grown to n with the plain finds a strong player adds."""
    d = list(d)
    i = 0
    while len(d) < n:
        d.append(["Found You!", "Steel Bars", "Take Cover", "Read Me the Rules", "Jump Scare", "Lean on It", "Lights Out"][i % 7])
        i += 1
    return d


def routeDeck(route, n):
    """A route's deck of n: the plain deck of n with finds swapped for the route's scalers and partners."""
    r = ROUTES[route]
    add = r["scalers"] + r["partners"][:2] + ["Steel Bars", "Take Cover"]
    if n >= 24:
        add = add + r["partners"][2:] + r["scalers"] + ["Found You!"]
    d = list(STARTER) + add
    i = 0
    while len(d) < n:
        d.append(["Found You!", "Steel Bars", "Take Cover", "Surprise!", "Put Up Bars", "Duck"][i % 6])
        i += 1
    return d[:n] if len(d) > n else d


# ---------------------------------------------------------------------------------------------------------------- state
class Thing:
    __slots__ = ("foe", "nerve", "weight", "F", "loc", "corn", "riled", "mi", "extra", "spook", "star", "hit", "cs", "skip")

    def clone(self):
        t = Thing.__new__(Thing)
        t.foe, t.nerve, t.weight, t.F, t.loc, t.corn, t.riled, t.mi, t.extra, t.spook, t.star, t.hit, t.cs, t.skip = (
            self.foe, self.nerve, self.weight, self.F, self.loc, self.corn, self.riled, self.mi, self.extra, self.spook,
            self.star, self.hit, self.cs, self.skip)
        return t


def mkThing(name, grow):
    f = FOES[name]
    t = Thing()
    t.foe = f
    t.nerve = round(f.nerve * grow[0])
    t.weight = max(1, round(f.weight * grow[0] * WMUL))
    t.hit = grow[1]
    t.F, t.loc, t.corn, t.riled, t.mi, t.extra, t.spook, t.star, t.cs, t.skip = 0, 0, 0, False, 0, 0, 0, 0, 0, 0
    return t


class S:
    __slots__ = ("hp", "block", "hype", "bars", "things", "powers", "draw", "disc", "hand", "played", "turn", "rng",
                 "cells", "bursts", "stats", "queue", "grow", "deckreads", "maxhp", "refill")

    def clone(self):
        s = S.__new__(S)
        s.hp, s.block, s.hype, s.bars, s.turn, s.bursts, s.maxhp = self.hp, self.block, self.hype, self.bars, self.turn, self.bursts, self.maxhp
        s.things = [t.clone() for t in self.things]
        s.powers = dict(self.powers)
        s.draw, s.disc, s.hand, s.played = list(self.draw), list(self.disc), list(self.hand), list(self.played)
        s.rng = self.rng  # shared: a leaf may shuffle mid-turn; players never read the draw pile's order
        s.cells = list(self.cells)
        s.stats = dict(self.stats)
        s.queue = list(self.queue)
        s.grow = self.grow
        s.deckreads = self.deckreads
        s.refill = self.refill
        return s


def loose(s):
    return [t for t in s.things if t.loc == 0]


def inbox(s):
    return [t for t in s.things if t.loc == 1]


SPOOK_PUSH = bool(int(os.environ.get("SPOOK_PUSH", "0")))  # a Spooked thing in the box pushes with half its weight


SPOOK_HALF_WITH = os.environ.get("SPOOK_HALF_WITH", "echo")  # "echo": a Spooked thing pushes half only with Everybody Back In down


def push(t, s=None):
    half = SPOOK_PUSH and t.spook and (SPOOK_HALF_WITH != "echo" or (s is not None and s.powers.get("echo")))
    w = (t.weight + 1) // 2 if half else t.weight
    return w + (max(0, t.F - t.nerve) if PANIC else 0)


def boxPush(s):
    return sum(push(t, s) for t in s.things if t.loc == 1)


def frighten(s, t, n):
    if n <= 0 or t.loc == 2:
        return
    before = min(t.F, t.nerve)
    t.F += n
    s.stats["nerve"] = s.stats.get("nerve", 0) + (min(t.F, t.nerve) - before)


def runIn(s):
    """Every loose thing at its nerve runs into the box; with Everybody Back In down, each one that runs in frightens
    every loose thing by 2 for each thing in the box, and so on until no one else runs."""
    while True:
        ran = [t for t in s.things if t.loc == 0 and t.F >= t.nerve]
        if not ran:
            return
        for t in ran:
            t.loc = 1
        s.stats["ranturn"] = s.stats.get("ranturn", 0) + len(ran)
        if s.powers.get("echo"):
            for r in ran:
                for u in s.things:
                    if u.loc == 0 and (u.spook or ECHO == "all"):
                        frighten(s, u, (r.nerve // ECHO_DIV) * s.powers["echo"])


TRACE = None


def drawCards(s, n):
    for _ in range(n):
        if not s.draw:
            if not s.disc:
                return
            s.draw = s.disc
            s.disc = []
            s.rng.shuffle(s.draw)
        s.hand.append(s.draw.pop())


def play(s, i, target):
    """Plays hand card i on thing index target (or None)."""
    name = s.hand.pop(i)
    c = CARDS[name]
    if c["power"]:
        s.powers[c["power"]] = s.powers.get(c["power"], 0) + 1
    else:
        s.played.append(name)
    t = s.things[target] if target is not None else None
    if t is not None and t.loc != 0:
        t = None
    s.block += c["block"]
    s.hype += c["hype"]
    if t is not None:
        frighten(s, t, c["fright"])
        if s.powers.get("mega"):
            frighten(s, t, s.hype * s.powers["mega"])
        if HYPE_RULE == "aimed" and c["aimed"] and c["sp"] not in ("prize", "hundred", "lastin"):
            frighten(s, t, s.hype)
        if c["spook"]:
            t.spook = 1
        if c["star"]:
            t.star += c["star"]
    s.bars += c["bars"]
    sp = c["sp"]
    if sp == "squeeze":
        s.bars += boxPush(s)
    elif sp == "peer" and t is not None:
        frighten(s, t, (boxPush(s) + 1) // 2)
    elif sp == "wall":
        s.bars += WALLX * s.stats.get("loudturn", 0)
    elif sp == "horn":
        x = HORNX * s.stats.get("loudturn", 0)
        for u in s.things:
            if u.loc == 0:
                frighten(s, u, x)
    elif sp == "louder":
        s.stats["louder"] = 1
    elif sp == "headcount":
        drawCards(s, len(inbox(s)))
    elif sp == "unbox" and t is not None:
        frighten(s, t, 3 * s.hype)
    elif sp == "barrier":
        s.bars += 2 * s.hype
    elif sp == "viral":
        s.hype *= 2
    elif sp == "double":
        s.bars *= 2
    elif sp == "rattle":
        x = s.bars // 2
        if RATTLE_SPENDS:
            s.bars = 0
        for u in s.things:
            if u.loc == 0:
                frighten(s, u, x)
    elif sp == "behind":
        x = s.bars // 2
        s.bars -= x
        s.block += x
    elif sp == "locks":
        drawCards(s, min(3, s.bars // 8))
    elif sp == "bump":
        for u in s.things:
            if u.loc == 0:
                frighten(s, u, 3)
    elif sp == "prize" and t is not None:
        t.skip = 1
    elif sp == "lastin" and t is not None:
        if t.F * 2 >= t.nerve:
            frighten(s, t, t.nerve - t.F)
    elif sp == "reveal":
        x, s.hype = s.hype, 0
        for u in s.things:
            if u.loc == 0:
                frighten(s, u, 3 * x)
    elif sp == "cooldown":
        s.block += 3 * s.hype
        s.hype = 0
    elif sp == "hundred" and t is not None:
        if t.F * 2 >= t.nerve:
            t.loc = 2
            s.cells.append(1)
            if s.queue:
                s.things.append(justIn(mkThing(s.queue.pop(0), s.grow)))
    elif sp == "reaction":
        for u in s.things:
            if u.loc == 1 and u.F > u.nerve:
                s.hype += u.F - u.nerve
                u.F = u.nerve
    elif sp == "mixed":
        s.bars += 5 * len({u.foe.cls for u in s.things if u.loc == 1})
    elif sp == "statuses" and t is not None:
        k = (1 if t.spook else 0) + (1 if t.star else 0) + (1 if t.riled else 0) + (1 if t.corn else 0)
        frighten(s, t, 4 * k)
    elif sp == "spookall":
        for u in s.things:
            if u.loc == 0:
                u.spook = 1
    if c["draw"]:
        drawCards(s, c["draw"])
    if c["calm"]:
        for u in s.things:
            if u.loc == 1 and u.F > u.nerve:
                u.F = u.nerve
    if c["loud"]:
        L = c["loud"] + (s.hype if HYPE_RULE == "loud" else 0)
        if c["loud"] >= AMPMIN and s.powers.get("amp"):
            L = L * (1 + s.powers["amp"]) if AMPMODE == "double" else L + AMP * s.powers["amp"]
        L *= (2 if s.stats.get("louder") and sp != "louder" else 1)
        s.stats["loudturn"] = s.stats.get("loudturn", 0) + L
        for u in s.things:
            if u.loc in (0, 1):
                frighten(s, u, L * (2 if (u.spook and u.loc == 0) else 1))
    before = {id(u) for u in s.things if u.loc == 1}
    runIn(s)
    s.stats["plays"] = s.stats.get("plays", 0) + 1
    if TRACE is not None:
        ran = [u.foe.name for u in s.things if u.loc == 1 and id(u) not in before]
        TRACE.append(f"    {name}" + (f" on the {t.foe.name}" if t is not None else "") + ": "
                     + ", ".join(f"{u.foe.name} {u.F}/{u.nerve}" + (" (in)" if u.loc == 1 else "") for u in s.things if u.loc != 2)
                     + f"; bars {s.bars} / push {boxPush(s)}; Block {s.block}; Hype {s.hype}" + (f"; runs in: {', '.join(ran)}" if ran else ""))


def justIn(t):
    """A thing that arrives shows its intent and acts a turn later (L117)."""
    t.skip = 1
    return t


def shortfall(s):
    return math.ceil(HOLDX * max(0, boxPush(s) - s.bars)) if inbox(s) else 0


def press(s, hold=False):
    box = inbox(s)
    if not box:
        return
    p = boxPush(s)
    short = p - s.bars
    if short <= 0 or (hold and HOLD):
        if short > 0:
            cost = math.ceil(HOLDX * short)
            s.hp -= cost  # he holds the door himself: Block does not stop it
            s.stats["holds"] = s.stats.get("holds", 0) + 1
            s.stats["heldhp"] = s.stats.get("heldhp", 0) + cost
        for t in box:
            t.loc = 2
        if short > 0:
            s.bars = 0
        elif LEFTOVER == "1":
            pass
        elif LEFTOVER == "need" or s.powers.get("scaffold"):
            s.bars -= p
        else:
            s.bars = 0
        s.cells.append(len(box))
        if s.powers.get("wild"):
            s.hype += len(box) * s.powers["wild"]
        if s.queue is not None and REFILL == "each":
            for t in box:
                if s.queue:
                    s.things.append(justIn(mkThing(s.queue.pop(0), s.grow)))
    else:
        s.bars = 0
        s.bursts += 1
        for t in box:
            t.loc = 0
            t.F = t.nerve // 2
            if CORNER in ("burst", "both"):
                t.cs += 1
            else:
                t.riled = True
    if REFILL == "clear" and s.queue and all(t.loc == 2 for t in s.things):
        for k in s.refill:
            s.queue.pop(0)
            s.things.append(justIn(mkThing(k, s.grow)))


REFILL = os.environ.get("REFILL", "each")  # the long room: one comes in for each caged, or the room comes again as it clears


def thingsTurn(s):
    for t in s.things:
        if t.loc != 0:
            continue
        hit, times = t.foe.moves[t.mi % len(t.foe.moves)]
        if t.skip:
            t.skip = 0
            t.mi += 1
            continue
        d = (hit * t.hit + t.corn + t.extra)
        d *= 1 + 0.5 * t.cs
        if t.riled:
            d *= RILED
        if t.star:
            d *= 0.75
        if SHAKEN and t.F * 2 >= t.nerve:
            d *= 0.75
        d = int(d)
        for _ in range(times):
            b = min(s.block, d)
            s.block -= b
            s.hp -= d - b
        t.mi += 1
        t.riled = False
        if t.star:
            t.star -= 1
        t.extra += t.foe.grow * t.hit
    if CORNERED:
        for t in s.things:
            if t.loc == 0 and t.F * 2 >= t.nerve:
                t.corn += round(BITE[t.foe.cls] * t.hit)


def endTurn(s, hold=False):
    press(s, hold)
    s.disc.extend(s.hand)
    s.disc.extend(s.played)
    s.hand, s.played = [], []
    if won(s):
        return
    thingsTurn(s)


def won(s):
    return all(t.loc == 2 for t in s.things) and not s.queue


def startTurn(s):
    s.turn += 1
    s.stats["loudturn"] = 0
    s.block = 0
    s.stats["ranturn"] = 0
    s.stats["louder"] = 0
    d = len(s.draw) + len(s.disc)
    n = math.ceil(d / 2) if s.turn % 2 == 1 else d // 2
    drawCards(s, 5 if HAND == "5" else max(5, n))


def newFight(deck, kinds, seed, act=1, hp=HP, queue=None):
    s = S()
    s.rng = random.Random(seed)
    s.grow = GROW[act]
    s.things = [mkThing(k, s.grow) for k in kinds]
    s.queue = list(queue) if queue else []
    s.refill = list(kinds)
    s.hp, s.maxhp, s.block, s.hype, s.bars, s.turn, s.bursts = hp, HP, 0, 0, 0, 0, 0
    s.powers = {}
    s.draw = list(deck)
    s.rng.shuffle(s.draw)
    # the first hand holds a quiet Block card when the deck has one (v0.5's opening swap, carried)
    blk = [i for i, n in enumerate(s.draw) if CARDS[n]["block"] and not CARDS[n]["loud"]]
    if blk and not any(CARDS[n]["block"] for n in s.draw[-5:]):
        i = blk[0]
        s.draw[i], s.draw[-1] = s.draw[-1], s.draw[i]
    s.disc, s.hand, s.played, s.cells = [], [], [], []
    s.stats = {}
    s.deckreads = {CARDS[n]["reads"] for n in deck if CARDS[n]["reads"]}
    return s


# ---------------------------------------------------------------------------------------------------------------- the leaf
def threat(t):
    m = t.foe.moves
    avg = sum(h * k for h, k in m) / len(m)
    return (avg * t.hit + t.corn + t.extra) * (1 + 0.5 * t.cs)


def cageWorth(t):
    return 10 + 4 * threat(t)


def value(s):
    if s.hp <= 0:
        return -10000.0
    if won(s):
        return 1000.0 + 2 * s.hp
    v = float(s.hp)
    need = 0
    for t in s.things:
        if t.loc == 2:
            v += cageWorth(t)
        elif t.loc == 0:
            prog = min(t.F, t.nerve) / t.nerve
            v += 0.55 * prog * cageWorth(t)
            v -= 1.2 * threat(t)
            need += push(t, s)
            if t.spook:
                v += 0.1 * cageWorth(t)  # it takes double noise and pushes half
    v += 0.6 * min(s.bars, need)
    hw = (1.2 if ("your Hype" in s.deckreads) else 0.0) + (HYPE_W if HYPE_RULE != "none" else 0.0)
    v += hw * s.hype
    v += sum(POWER_WORTH.get(k, 0) * n for k, n in s.powers.items())
    return v


POWER_WORTH = {"echo": 8, "scaffold": 5, "mega": 4, "wild": 4, "amp": float(os.environ.get("AMPW", "8"))}
AMP = int(os.environ.get("AMP", "3"))
AMPMODE = os.environ.get("AMPMODE", "double")
AMPMIN = int(os.environ.get("AMPMIN", "3"))
WALLX = int(os.environ.get("WALLX", "3"))
HORNX = int(os.environ.get("HORNX", "3"))
HPW = float(os.environ.get("HPW", "1"))
HOLDK = float(os.environ.get("HOLDK", "0.35"))
HYPE_W = float(os.environ.get("HYPE_W", "0.8"))  # a power down, for the turns it has left


def leaf(s):
    return leaf2(s)[0]


def leaf2(s):
    """The state's worth after the press and the things' turn, at the better end of a short cage: (worth, hold)."""
    x = s.clone()
    x.rng = random.Random(0)
    endTurn(x, False)
    v, h = value(x), False
    sh = shortfall(s)
    # the leaf sees one turn, so it would pay any health to win now: the door is held only when it costs no more than
    # HOLDK times the hits a burst would leave him facing next turn (the caged ones Cornered)
    room = sum(threat(t) * (1.5 if t.loc == 1 else 1.0) for t in s.things if t.loc in (0, 1))
    if HOLD and 0 < sh < s.hp and sh <= HOLDK * room:
        y = s.clone()
        y.rng = random.Random(0)
        endTurn(y, True)
        vy = value(y) - (HPW - 1) * sh  # health paid at the door weighs more than the leaf's one turn sees
        if vy > v:
            v, h = vy, True
    return v, h


# ---------------------------------------------------------------------------------------------------------------- players
def options(s):
    """Distinct plays from the hand: (index, target)."""
    seen = set()
    out = []
    targets = [i for i, t in enumerate(s.things) if t.loc == 0]
    for i, n in enumerate(s.hand):
        c = CARDS[n]
        if c["aimed"]:
            for j in targets:
                t = s.things[j]
                if c["sp"] in ("hundred", "lastin") and t.F * 2 < t.nerve:
                    continue
                key = (n, t.foe.name, t.F, t.corn, t.spook, t.star, t.cs, t.skip)
                if key in seen:
                    continue
                seen.add(key)
                out.append((i, j))
        else:
            if n in seen:
                continue
            seen.add(n)
            out.append((i, None))
    return out


def turnRandom(s, rng):
    order = list(range(len(s.hand)))
    rng.shuffle(order)
    keep = [s.hand[i] for i in order if rng.random() < 0.5]
    for n in keep:
        if n not in s.hand:
            continue
        i = s.hand.index(n)
        tg = [j for j, t in enumerate(s.things) if t.loc == 0]
        play(s, i, rng.choice(tg) if (CARDS[n]["aimed"] and tg) else None)
        if won(s):
            return False
    return rng.random() < 0.5 and shortfall(s) < s.hp


def turnEverything(s, rng):
    """Plays every card it holds, in the order dealt, each aimed card at the loose thing nearest its nerve: what a
    first-time person does (LN156's player that plays every Loud card it holds)."""
    while s.hand:
        n = s.hand[0]
        tg = [j for j, t in enumerate(s.things) if t.loc == 0]
        tgt = None
        if CARDS[n]["aimed"] and tg:
            tgt = min(tg, key=lambda j: s.things[j].nerve - s.things[j].F)
        play(s, 0, tgt)
        if won(s):
            return False
    return 0 < shortfall(s) <= CARELESS_HOLD and shortfall(s) < s.hp


def turnGreedy(s, rng):
    best = leaf(s)
    while s.hand:
        cand = None
        for i, j in options(s):
            x = s.clone()
            play(x, i, j)
            v = leaf(x)
            if v > best + 1e-9:
                best, cand = v, (i, j)
        if cand is None:
            return leaf2(s)[1]
        play(s, *cand)
        if won(s):
            return False
    return leaf2(s)[1]


BEAM = int(os.environ.get("BEAM", "10"))
TRACEON = False
LOGS = []


def sig(s):
    return (s.bars, s.hype, s.block, tuple((t.F, t.loc, t.spook, t.star, t.skip) for t in s.things), tuple(sorted(s.hand)),
            tuple(sorted(s.powers.items())), s.stats.get("loudturn", 0), s.stats.get("louder", 0))


def turnSearch(s, rng):
    root = s
    best = (leaf(root), [])
    frontier = [(best[0], root, [])]
    while frontier:
        nxt = []
        seen = set()
        for _, st, path in frontier:
            for i, j in options(st):
                x = st.clone()
                play(x, i, j)
                k = sig(x)
                if k in seen:
                    continue
                seen.add(k)
                v = leaf(x)
                p = path + [(st.hand[i], j)]
                nxt.append((v, x, p))
                if v > best[0]:
                    best = (v, p)
        nxt.sort(key=lambda r: -r[0])
        frontier = nxt[:BEAM]
    global TRACE
    if TRACEON:
        TRACE = []
    for name, j in best[1]:
        if name in s.hand:
            play(s, s.hand.index(name), j)
            if won(s):
                break
    out = [] if TRACE is None else TRACE
    TRACE = None
    if TRACEON:
        LOGS.extend(out)
        LOGS.append("    kept in hand: " + (", ".join(s.hand) or "none"))
    return False if won(s) else leaf2(s)[1]


def turnSlow(s, rng):
    """The safest slow line (LN180): every quiet card first (bars, Block, Hype); then a loud or aimed card only while
    the bars would hold every loose thing at once with no panic; never a burst it can see coming."""
    def quiet(n):
        return CARDS[n]["loud"] == 0 and not CARDS[n]["aimed"]
    for n in sorted(list(s.hand), key=lambda n: 0 if quiet(n) else 1):
        if n not in s.hand:
            continue
        i = s.hand.index(n)
        if not quiet(n):
            need = sum(t.weight for t in s.things if t.loc in (0, 1)) + 2
            if s.bars < need:
                continue
        tg = [j for j, t in enumerate(s.things) if t.loc == 0]
        tgt = min(tg, key=lambda j: s.things[j].nerve - s.things[j].F) if (CARDS[n]["aimed"] and tg) else None
        x = s.clone()
        play(x, i, tgt)
        if boxPush(x) > x.bars:
            continue
        play(s, i, tgt)
        if won(s):
            return False
    return False


PLAYERS = {"random": turnRandom, "everything": turnEverything, "greedy": turnGreedy, "search": turnSearch,
           "slow": turnSlow}


def fight(deck, kinds, player, seed, act=1, hp=HP, log=None, queue=None, cap=TURN_CAP, rec=None):
    s = newFight(deck, kinds, seed, act, hp, queue)
    prng = random.Random(seed * 7 + 1)
    f = PLAYERS[player]
    while True:
        startTurn(s)
        n0 = s.stats.get("nerve", 0)
        if log is not None:
            log.append(f"Turn {s.turn}: hand {', '.join(s.hand)}; Hype {s.hype}, bars {s.bars}, health {s.hp}; shown: "
                       + ", ".join(f"{t.foe.name} {int((t.foe.moves[t.mi % len(t.foe.moves)][0] * t.hit + t.corn + t.extra) * (1 + 0.5 * t.cs))}"
                                   + (f"x{t.foe.moves[t.mi % len(t.foe.moves)][1]}" if t.foe.moves[t.mi % len(t.foe.moves)][1] > 1 else "") for t in loose(s)))
        hold = bool(f(s, prng))
        if log is not None and LOGS:
            log.extend(LOGS)
            del LOGS[:]
        if rec is not None:
            rec.append(s.stats.get("nerve", 0) - n0)
        if log is not None:
            log.append("  in the cage: " + (", ".join(f"{t.foe.name} (push {push(t, s)})" for t in inbox(s)) or "none")
                       + f"; bars {s.bars}; Block {s.block}" + ("; holds the door" if hold and shortfall(s) else ""))
        endTurn(s, hold)
        if log is not None:
            log.append(f"  after the press and their turn: caged {sum(t.loc == 2 for t in s.things)}, bursts {s.bursts}, "
                       f"health {s.hp}; loose: " + ", ".join(f"{t.foe.name} {t.F}/{t.nerve}" + (f" cornered +{t.corn}" if t.corn else "")
                                                             for t in loose(s)))
        if s.hp <= 0:
            return dict(won=False, hp=s.hp, turns=s.turn, bursts=s.bursts, cells=s.cells, capped=False, holds=s.stats.get("holds", 0), heldhp=s.stats.get("heldhp", 0))
        if won(s):
            return dict(won=True, hp=s.hp, turns=s.turn, bursts=s.bursts, cells=s.cells, capped=False, holds=s.stats.get("holds", 0), heldhp=s.stats.get("heldhp", 0))
        if s.turn >= cap:
            return dict(won=False, hp=s.hp, turns=s.turn, bursts=s.bursts, cells=s.cells, capped=True, holds=s.stats.get("holds", 0), heldhp=s.stats.get("heldhp", 0))


def act(deck, player, seed, actn=1):
    hp = HP
    for i, f in enumerate(ACT):
        if f == "REST":
            hp = min(HP, hp + int(REST * HP))
            continue
        r = fight(deck, FIGHTS[f], player, seed + 31 * i, actn, hp)
        if not r["won"]:
            return dict(cleared=False, reached=f, hp=0)
        hp = r["hp"]
    return dict(cleared=True, hp=hp)


# ---------------------------------------------------------------------------------------------------------------- readings
def summ(rows):
    n = len(rows)
    w = [r for r in rows if r["won"]]
    return dict(n=n, won=round(100 * len(w) / n, 1),
                lost_in_won=round(statistics.mean([HP - r["hp"] for r in w]), 1) if w else None,
                turns_won=round(statistics.mean([r["turns"] for r in w]), 2) if w else None,
                bursts=sum(r["bursts"] for r in rows), capped=sum(r["capped"] for r in rows),
                holds=sum(r["holds"] for r in rows), heldhp=sum(r["heldhp"] for r in rows),
                big_cells=sum(sum(1 for c in r["cells"] if c >= 2) for r in rows))


def cmdPlayers(a):
    seeds = seedsOf(a.pool, a.seeds)
    out = {}
    for p in a.players.split(","):
        rows = {f: [fight(STARTER, k, p, s) for s in seeds] for f, k in FIGHTS.items()}
        allr = [r for v in rows.values() for r in v]
        acts = [act(STARTER, p, s) for s in seeds]
        out[p] = dict(fights=summ(allr), boss=summ(rows["boss"]), hard=summ(rows["eyes"] + rows["monitor"]),
                      acts=f"{sum(x['cleared'] for x in acts)} of {len(acts)}")
        print(p, json.dumps(out[p]), flush=True)
    return out


def cmdDecks(a):
    seeds = seedsOf(a.pool, a.seeds)
    size = a.size
    decks = {"starter": STARTER}
    only = a.only.split(",") if a.only else None
    for k in PLAIN7:
        decks[f"plain {k} {size}"] = grow(plain7(k), size)
    neutral = ["Take Cover", "Found You!", "Read Me the Rules", "Lean on It"]
    for r, d in ROUTES.items():
        decks[f"{r} {size}"] = routeDeck(r, size)
        decks[f"{r} {size} swapped"] = grow(list(STARTER) + neutral[:len(d["scalers"])] + d["partners"][:2] + ["Steel Bars", "Take Cover"], size)
        decks[f"{r} {size} alone"] = grow(list(STARTER) + d["scalers"] + neutral[:2] + ["Steel Bars", "Take Cover"], size)
    if only:
        decks = {k: v for k, v in decks.items() if any(o in k for o in only)}
    out = {}
    if a.random_decks and a.only == "random":
        decks = {}
    if a.random_decks:
        pool = [c for c in POOL if CARDS[c]["route"] not in ("variety", "crowd", "build")]
        for r, d in ROUTES.items():
            if r in ("crowd", "build"):
                continue
            brow = []
            starts = 0
            for k in range(a.random_decks):
                rr = random.Random(seeds[0] + 13 * k)
                others = [c for c in pool if c not in d["scalers"]]
                deck = grow(list(STARTER) + d["scalers"] + [rr.choice(others) for _ in range(2)] + ["Steel Bars", "Take Cover"], size)
                w = [fight(deck, FIGHTS["boss"], "search", s, a.act) for s in seeds[:4]]
                brow += w
                starts += 1 if sum(x["won"] for x in w) >= 2 else 0
            out[f"{r} {size} among random cards / search"] = dict(fights=summ(brow), boss=summ(brow), decks=a.random_decks, decks_that_win_half=starts)
            print(f"{r} {size} among random cards / search", json.dumps(out[f"{r} {size} among random cards / search"]), flush=True)
    for name, deck in decks.items():
        for p in a.players.split(","):
            rows = {f: [fight(deck, k, p, s, a.act) for s in seeds] for f, k in FIGHTS.items()}
            allr = [r for v in rows.values() for r in v]
            out[f"{name} / {p}"] = dict(fights=summ(allr), boss=summ(rows["boss"]))
            print(f"{name} / {p}", json.dumps(out[f'{name} / {p}']), flush=True)
    return out


LONG_ACT = int(os.environ.get("LONG_ACT", "3"))  # the long room's things at Act 3's size, so no deck empties it in a turn
LONG = ["moth", "guard", "hands", "chair", "rats", "moth", "guard", "hands", "chair", "rats"] * 6


def longRoom(deck, seed, player="greedy", turns=9):
    rec = []
    fight(deck, ["moth", "guard", "hands"], player, seed, LONG_ACT, hp=10 ** 6, queue=LONG, cap=turns, rec=rec)
    rec += [0] * (turns - len(rec))
    return rec


def cmdRoutes(a):
    seeds = seedsOf(a.pool, a.seeds)
    p = a.player
    base = [longRoom(STARTER, s, p) for s in seeds]
    b13 = statistics.mean([sum(r[0:3]) / 3 for r in base])
    out = {"base_turns_1_3": round(b13, 2), "player": p, "population": f"{len(seeds)} {a.pool} seeds, the long room "
           "(three things at Act 3's size, each one caged replaced from a queue of sixty; health without end), nine turns"}
    rows = {}

    def read(deck, tag, ss):
        rr = [longRoom(deck, s, p) for s in ss]
        late = statistics.mean([sum(r[6:9]) / 3 for r in rr])
        rows[tag] = round(late / b13, 2)
        print(tag, rows[tag], flush=True)

    read(STARTER, "starter", seeds)
    read(plainDeck(17), "plain 17", seeds)
    support = ["Steel Bars", "Steel Bars"]          # every arm holds the same two plain bar cards
    neutral = ["Take Cover", "Found You!", "Read Me the Rules", "Take Cover"]  # plain cards that feed no route's count
    for r, d in ROUTES.items():
        sc, pa = d["scalers"], d["partners"]
        read(STARTER + support + sc + neutral[: len(pa)], f"{r}: scalers alone (partners swapped for plain cards)", seeds)
        read(STARTER + support + sc + pa, f"{r}: with partners", seeds)
        read(STARTER + support + neutral[: len(sc)] + pa, f"{r}: partners, scalers swapped for plain cards", seeds)
        pool = [c for c in POOL if c not in sc]
        lates = []
        for k, s in enumerate(seeds):
            for h in range(3):
                rr = random.Random(s * 3 + 17 * k + h)
                deck = STARTER + support + sc + [rr.choice(pool) for _ in range(len(pa))]
                r_ = longRoom(deck, s + h, p)
                lates.append(sum(r_[6:9]) / 3)
        rows[f"{r}: among random cards"] = round(statistics.mean(lates) / b13, 2)
        print(f"{r}: among random cards", rows[f"{r}: among random cards"], flush=True)
    out["rows"] = rows
    return out


def cmdSlow(a):
    seeds = seedsOf(a.pool, a.seeds)
    out = {}
    for deckname, deck in (("starter", STARTER), ("plain mix 17 (Act 2)", plain7("mix")), ("hype 17 (Act 2)", routeDeck("hype", 17)),
                           ("volume 17 (Act 2)", routeDeck("volume", 17))):
        actn = 1 if deckname == "starter" else 2
        for p in ("slow", "search"):
            rows = {f: [fight(deck, k, p, s, actn) for s in seeds] for f, k in FIGHTS.items()}
            allr = [r for v in rows.values() for r in v]
            out[f"{deckname} / {p}"] = dict(fights=summ(allr), boss=summ(rows["boss"]))
            print(f"{deckname} / {p}", json.dumps(out[f'{deckname} / {p}']), flush=True)
    return out


def cmdDraws(a):
    """L26: a card that draws against a card that does nothing, once and twice, in the starter, the search."""
    seeds = seedsOf(a.pool, a.seeds)
    out = {}
    for tag, add in (("starter + Blank", ["Blank"]), ("starter + Read Me the Rules", ["Read Me the Rules"]),
                     ("starter + 2 Blank", ["Blank", "Blank"]), ("starter + 2 Read Me the Rules", ["Read Me the Rules"] * 2)):
        rows = [fight(STARTER + add, k, "search", s) for k in FIGHTS.values() for s in seeds]
        acts = [act(STARTER + add, "search", s) for s in seeds]
        out[tag] = dict(fights=summ(rows), acts=f"{sum(x['cleared'] for x in acts)} of {len(acts)}")
        print(tag, json.dumps(out[tag]), flush=True)
    return out


def cmdFinds(a):
    seeds = seedsOf(a.pool, a.seeds)
    out = {}
    for c in ["Blank"] + POOL + ["A Hundred Days"]:
        deck = STARTER + [c]
        rows = [fight(deck, k, "search", s) for k in FIGHTS.values() for s in seeds]
        acts = [act(deck, "search", s) for s in seeds]
        out[c] = dict(fights=summ(rows), acts=f"{sum(x['cleared'] for x in acts)} of {len(acts)}")
        print(c, json.dumps(out[c]), flush=True)
    return out


def cmdVariants(a):
    """One rule arm (set by the environment): the search's health lost and bosses, and the careless player's fights."""
    seeds = seedsOf(a.pool, a.seeds)
    row = {}
    for name, deck, actn in (("starter, Act 1", STARTER, 1), ("plain mix 17, Act 2", plain7("mix"), 2),
                             ("hype 17, Act 2", routeDeck("hype", 17), 2), ("volume 17, Act 2", routeDeck("volume", 17), 2)):
        rows = [fight(deck, k, "search", s, actn) for k in FIGHTS.values() for s in seeds]
        boss = [fight(deck, FIGHTS["boss"], "search", s, actn) for s in seeds]
        ev = [fight(deck, k, "everything", s, actn) for k in FIGHTS.values() for s in seeds]
        sm, se = summ(rows), summ(ev)
        row[name] = (f"search {sm['won']}% lost {sm['lost_in_won']} bosses {sum(r['won'] for r in boss)}/{len(boss)} bursts {sm['bursts']} "
                     f"holds {sm['holds']} cap {sm['capped']}; careless {se['won']}% lost {se['lost_in_won']} bursts {se['bursts']} cap {se['capped']}")
        print(name, "|", row[name], flush=True)
    if a.acts:
        for p in ("everything", "greedy", "search"):
            acts = [act(STARTER, p, s) for s in seeds]
            row[f"acts {p}"] = f"{sum(x['cleared'] for x in acts)} of {len(acts)}"
            print("acts", p, row[f"acts {p}"], flush=True)
    return row


def cmdExample(a):
    global TRACE
    deck = STARTER + (a.deck.split(",") if a.deck else [])
    s0 = seedsOf(a.pool, a.seed + 1)[-1]
    log = []

    class Tee(list):
        def append(self, x):
            list.append(self, x)

    # play the fight once with the search; the trace is taken on the real plays only (the search plays clones silently)
    import types
    real_search = turnSearch

    def traced(s, rng):
        global TRACE
        TRACE = None
        root = s.clone()
        hold = real_search(s, rng)
        # replay on the clone to print the chosen plays
        TRACE = []
        played = list(s.played) + [k for k in root.hand if k not in s.hand and k not in s.played]
        return hold

    global TRACEON
    TRACEON = True
    r = fight(deck, FIGHTS[a.fight], "search", s0, a.act, log=log)
    print("\n".join(log))
    print(r)


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd")
    ap.add_argument("--pool", default="dev")
    ap.add_argument("--seeds", type=int, default=20)
    ap.add_argument("--players", default="random,everything,greedy,search")
    ap.add_argument("--player", default="greedy")
    ap.add_argument("--act", type=int, default=1)
    ap.add_argument("--size", type=int, default=17)
    ap.add_argument("--random-decks", type=int, default=0)
    ap.add_argument("--seed", type=int, default=3)
    ap.add_argument("--fight", default="boss")
    ap.add_argument("--out")
    ap.add_argument("--only", default="")
    ap.add_argument("--acts", type=int, default=0)
    ap.add_argument("--deck", default="")
    a = ap.parse_args()
    res = {"players": cmdPlayers, "decks": cmdDecks, "routes": cmdRoutes, "slow": cmdSlow, "example": cmdExample,
           "draws": cmdDraws, "variants": cmdVariants, "finds": cmdFinds}[a.cmd](a)
    if a.out and res is not None:
        res = {"switches": dict(CORNER=CORNER, LEFTOVER=LEFTOVER, SHAKEN=SHAKEN, PANIC=PANIC, HAND=HAND, HOLD=HOLD, HOLDX=HOLDX,
                                HYPE_RULE=HYPE_RULE, WMUL=WMUL, GROW=GROW, BGROW=BGROW, KGROW=KGROW, HOLDK=HOLDK, BEAM=BEAM,
                                WALLX=WALLX, HORNX=HORNX), "args": vars(a), "out": res}
        with open(a.out, "w") as fh:
            json.dump(res, fh, indent=1)


if __name__ == "__main__":
    main()
