"""Prototype core for the new Depths rule, with flags. Fast mutable state."""
from __future__ import annotations
import random
from dataclasses import dataclass, field

SURFACE, PERISCOPE, MID, DEEP, CRUSH = range(5)
BOAT, ORDER, STANDING, MINE = "boat", "order", "standing", "mine"

@dataclass
class Rules:
    hull: int = 25
    t_income: int = 2
    s_income: int = 1
    cap: int = 10
    light_every: int = 3      # rounds per depth; 0 = never
    light_income: int = 0     # extra torpedoes a turn per depth of light
    dive_cost: int = 1
    one_move: bool = True
    min_damage: int = 0
    path: bool = True         # a guard must lie on the depths the shot crosses
    after: int = 0            # damage a turn to flagships once the light is at the bottom (grows)
    choice: bool = False      # income: 1T 1S and one more of either
    found_until: str = "dive" # "dive" or "turn" (goes dark at its owner's next turn)
    shot_grow: int = 0        # +1 damage every N rounds
    room: int = 6
    flag_power: int = 2
    flag_at: int = 2
    flag_floor: int = 3
    flag_quick: bool = True
    second_s: int = 1
    second_card: int = 1
    hand0: int = 4

R = Rules()

@dataclass(frozen=True, eq=False)
class Card:
    name: str
    kind: str
    t: int
    s: int = 0
    power: int = 0
    hull: int = 0
    floor: int = CRUSH
    top: int = 0
    keys: frozenset = frozenset()
    aim: str = ""
    on: dict = field(default_factory=dict)
    aura: object = None
    text: str = ""

class Boat:
    __slots__ = ("id", "card", "side", "depth", "damage", "found", "known", "loaded", "fresh", "moved", "plus", "temp", "more", "paid")
    def __init__(self, id, card, side, depth):
        self.id, self.card, self.side, self.depth = id, card, side, depth
        self.damage = 0; self.found = False; self.known = False; self.loaded = True; self.fresh = True; self.moved = False
        self.plus = 0; self.temp = 0; self.more = 0; self.paid = card.t + card.s
    def copy(self):
        b = Boat.__new__(Boat)
        b.id = self.id; b.card = self.card; b.side = self.side; b.depth = self.depth; b.damage = self.damage
        b.found = self.found; b.known = self.known; b.loaded = self.loaded; b.fresh = self.fresh; b.moved = self.moved
        b.plus = self.plus; b.temp = self.temp; b.more = self.more; b.paid = self.paid
        return b
    @property
    def left(self): return self.card.hull + self.more - self.damage

class Side:
    __slots__ = ("t", "s", "hand", "library", "wreck", "standing", "shots", "jam", "free")
    def copy(self):
        n = Side.__new__(Side)
        n.t = self.t; n.s = self.s; n.hand = self.hand[:]; n.library = self.library[:]
        n.wreck = self.wreck[:]; n.standing = self.standing[:]; n.shots = self.shots; n.jam = self.jam; n.free = self.free
        return n

class Sea:
    __slots__ = ("sides", "boats", "turn", "active", "shot", "winner", "cause", "shift", "layers", "flares", "next", "stats", "need", "auras", "light", "litset")
    def copy(self):
        n = Sea.__new__(Sea)
        n.sides = [self.sides[0].copy(), self.sides[1].copy()]
        n.boats = {k: b.copy() for k, b in self.boats.items()}
        n.turn = self.turn; n.active = self.active; n.shot = self.shot; n.winner = self.winner; n.cause = self.cause
        n.shift = self.shift; n.layers = self.layers; n.flares = self.flares; n.next = self.next; n.stats = None; n.need = self.need; n.auras = self.auras; n.light = self.light; n.litset = self.litset
        return n

    # ---- reading
    @property
    def round(self): return (self.turn + 1) // 2
    def relight(self):
        base = (self.round - 1) // R.light_every if R.light_every else 0
        self.light = max(0, min(CRUSH, base + self.shift))
        self.litset = tuple((d <= self.light and d not in self.layers) or any(f[0] == d for f in self.flares) for d in range(5))
        for b in self.boats.values():
            if self.litset[b.depth]: b.known = True
    def reaura(self):
        self.auras = tuple([(b.side, b.id, b.card.aura) for b in self.boats.values() if b.card.aura] + [(i, None, x.aura) for i in (0, 1) for x in self.sides[i].standing if x.aura])
    def lit(self, depth): return self.litset[depth]
    def seen(self, b): return b.found or self.litset[b.depth]
    def price(self, b):
        p = max(1, b.depth - self.light)
        for o in self.boats.values():
            if o.side == b.side:
                if "jam" in o.card.keys and o is not b: p += 1
            elif "echo" in o.card.keys: p -= 1
        return max(0, p)
    def power(self, b):
        c = b.card
        p = c.power + b.plus + b.temp
        if "pressure" in c.keys: p += b.depth
        if "shallow" in c.keys and b.depth == 0: p += 2
        if "ambush" in c.keys and not self.seen(b): p += 2
        side = self.sides[b.side]
        if b.side == self.active and side.shots and ("pack" in c.keys or any("allpack" in x.keys for x in side.standing)): p += side.shots
        for sd, src, f in self.auras:
            if sd == b.side and src != b.id: p += f(self, b, src)
        if R.shot_grow: p += max(0, (self.round - 1) // R.shot_grow)
        return max(0, p)
    def mine(self, side): return [b for b in self.boats.values() if b.side == side]
    def homing(self, b): return "homing" in b.card.keys
    def loss(self, b, d2): return 0 if self.homing(b) else abs(b.depth - d2)

    # ---- things that happen
    def log(self, *a):
        if self.stats is not None: self.stats.append((self.turn,) + a)
    def draw(self, side, n=1):
        s = self.sides[side]
        for _ in range(n):
            if s.library and len(s.hand) < 10: s.hand.append(s.library.pop())
    def gain(self, side, t=0, s=0):
        p = self.sides[side]; p.t = max(0, min(R.cap, p.t + t)); p.s = max(0, min(R.cap, p.s + s))
    def hurt_flag(self, side, n, why=""):
        if self.winner is None: self.hurt(self.boats["f%d" % side], n, why)
    def hurt(self, b, n, why="card"):
        if n <= 0 or b.id not in self.boats: return
        b.damage += n
        if b.id[0] == "f": self.log("flag", b.side, n, why)
        if b.left <= 0: self.sink(b, why)
    def sink(self, b, why="card"):
        if b.id not in self.boats: return
        if b.id[0] == "f":
            if self.winner is None: self.winner = 1 - b.side; self.cause = why
            return
        del self.boats[b.id]
        if b.card.aura: self.reaura()
        if b.card.kind == BOAT and "token" not in b.card.keys: self.sides[b.side].wreck.append(b.card)
        self.log("sunk", b.side, b.card.name)
        f = b.card.on.get("sunk")
        if f: f(self, b)
    def find(self, b):
        if b.found: return
        was = self.seen(b)
        b.found = True; b.known = True
        if not was:
            self.log("found", b.side, b.card.name, b.depth)
            f = b.card.on.get("found")
            if f: f(self, b)
            for o in list(self.boats.values()):
                if o.side != b.side and b.id in self.boats:
                    f = o.card.on.get("finds")
                    if f: f(self, o, b)
    def hide(self, b, forget=False):
        b.found = False
        if forget and not self.lit(b.depth): b.known = False
    def reload(self, b): b.loaded = True
    def fix(self, target, n):
        if target in self.boats: b = self.boats[target]; b.damage = max(0, b.damage - n)
    def space(self, side, depth): return sum(1 for b in self.boats.values() if b.side == side and b.depth == depth) < R.room
    def put(self, card, side, depth, fresh=True):
        if not self.space(side, depth): return None
        self.next += 1
        b = Boat("b%d" % self.next, card, side, depth); b.fresh = fresh
        self.boats[b.id] = b
        if card.aura: self.reaura()
        self.enter(b)
        return b
    def enter(self, b):
        if self.lit(b.depth): b.known = True
        for m in list(self.boats.values()):
            if m.card.kind == MINE and m.side != b.side and m.depth == b.depth and b.card.kind == BOAT:
                m.known = True
                del self.boats[m.id]
                m.card.on["mine"](self, m, b)
    def shift_depth(self, b, d):
        b.depth += d
        if d > 0: b.found = False
        self.enter(b)
        if b.id in self.boats:
            f = b.card.on.get("dive" if d > 0 else "rise")
            if f:
                for _ in range(1 + (d > 0) * sum("twice" in x.keys for x in self.sides[b.side].standing)): f(self, b)
            for x in self.sides[b.side].standing:
                f = x.on.get("anydive" if d > 0 else "anyrise")
                if f: f(self, b)

    # ---- the turn
    def begin(self):
        me = self.sides[self.active]
        me.shots = 0; me.jam = 0; me.free = 0
        self.flares = frozenset(f for f in self.flares if f[1] != self.active); self.relight()
        for b in self.boats.values():
            if b.side == self.active:
                b.loaded = True; b.fresh = False; b.moved = False; b.temp = 0
                if R.found_until == "turn": b.found = False
            if self.lit(b.depth): b.known = True
        L = self.light
        self.gain(self.active, R.t_income + R.light_income * L, R.s_income)
        self.draw(self.active)
        if R.after and self.light >= CRUSH and R.light_every:
            over = self.round - 1 - CRUSH * R.light_every
            if over >= 0: self.hurt_flag(self.active, R.after * (over + 1), "daylight")
        for b in list(self.boats.values()):
            if b.side == self.active and b.id in self.boats:
                f = b.card.on.get("start")
                if f: f(self, b)
        for x in list(me.standing):
            f = x.on.get("start")
            if f: f(self, self.active)
        self.need = R.choice
    def end(self):
        me = self.sides[self.active]
        for b in list(self.boats.values()):
            if b.side == self.active and b.id in self.boats:
                f = b.card.on.get("end")
                if f: f(self, b)
        for x in list(me.standing):
            f = x.on.get("end")
            if f: f(self, self.active)
        for b in self.boats.values(): b.temp = 0
        if self.winner is not None: return
        self.active = 1 - self.active; self.turn += 1
        self.begin()

    # ---- decisions
    def to_move(self):
        if self.winner is not None: return None
        return 1 - self.active if self.shot else self.active
    def targets(self, aim, side):
        if aim == "own": return [b.id for b in self.boats.values() if b.side == side and b.card.kind == BOAT and b.id[0] != "f"]
        if aim == "foe": return [b.id for b in self.boats.values() if b.side != side]
        if aim == "seen": return [b.id for b in self.boats.values() if b.side != side and self.seen(b)]
        if aim == "dark": return [b.id for b in self.boats.values() if b.side != side and not self.seen(b)]
        if aim == "depth": return list(range(5))
        if aim == "mend": return [b.id for b in self.boats.values() if b.side == side and b.damage]
        if aim == "spent": return [b.id for b in self.boats.values() if b.side == side and not b.loaded and b.card.kind == BOAT]
        if aim == "crush": return [b.id for b in self.boats.values() if b.side == side and b.depth == 4 and b.card.kind == BOAT and b.id[0] != "f"]
        if aim == "own+seen": return [(a.id, b.id) for a in self.boats.values() if a.side == side and a.card.kind == BOAT and a.id[0] != "f" for b in self.boats.values() if b.side != side and self.seen(b)]
        return []
    def answerers(self):
        sh, tg, power, silent = self.shot
        a = self.boats[sh]; foe = 1 - self.active
        d2 = self.boats[tg].depth
        lo, hi = min(a.depth, d2), max(a.depth, d2)
        return [b for b in self.boats.values() if b.side == foe and b.loaded and b.card.kind == BOAT and ((lo <= b.depth <= hi) or not R.path or "tether" in b.card.keys)] if not self.sides[self.active].free and not ("drone" in a.card.keys and any("wing" in x.keys for x in self.sides[self.active].standing)) else []
    def moves(self):
        if self.winner is not None: return []
        if self.need: return [("take", "t"), ("take", "s")]
        if self.shot:
            a = self.boats[self.shot[0]]; who = self.answerers()
            if not self.seen(a):
                return [("pass",), ("look", a.id)] if self.sides[1 - self.active].s >= self.price(a) else [("pass",)]
            return [("pass",)] + [("answer", b.id) for b in who]
        me = self.active; p = self.sides[me]; out = []
        foes = [b for b in self.boats.values() if b.side != me]
        seen = [b for b in foes if self.seen(b)]
        for b in self.boats.values():
            if b.side != me or b.card.kind != BOAT or (b.fresh and "quick" not in b.card.keys): continue
            if b.loaded and ("nofire" not in b.card.keys):
                pw = self.power(b)
                ts = [x.id for x in seen]
                for t in ts:
                    d2 = self.boats[t].depth
                    if pw - self.loss(b, d2) <= 0 and R.min_damage == 0: continue
                    out.append(("fire", b.id, t, 0))
                    if "silent" in b.card.keys and p.s >= 1 and not self.seen(b): out.append(("fire", b.id, t, 1))
            if not b.fresh and not (b.moved and R.one_move):
                if b.depth < b.card.floor and p.s >= R.dive_cost and self.space(me, b.depth + 1): out.append(("dive", b.id))
                if b.depth > b.card.top and self.space(me, b.depth - 1): out.append(("rise", b.id))
        for b in foes:
            if not self.seen(b) and p.s >= self.price(b): out.append(("look", b.id))
        done = set()
        for i, c in enumerate(p.hand):
            if c.t > p.t or c.s > p.s or c in done: continue
            done.add(c)
            if c.kind in (BOAT, MINE):
                ts = self.targets(c.aim, me) or [None]
                for d in range(c.top, c.floor + 1):
                    if not self.space(me, d): continue
                    for t in ts: out.append(("launch", c, d, t))
            elif c.aim:
                for t in self.targets(c.aim, me): out.append(("play", c, t))
            else: out.append(("play", c, None))
        out.append(("end",))
        return out
    def do(self, a):
        k = a[0]; me = self.active; p = self.sides[me]
        if k == "end": self.end()
        elif k == "take":
            self.gain(me, *( (1, 0) if a[1] == "t" else (0, 1))); self.need = False
        elif k == "launch":
            c = a[1]; p.hand.remove(c); p.t -= c.t; p.s -= c.s
            self.log("launch", me, c.name, a[2])
            b = self.put(c, me, a[2])
            f = c.on.get("launch")
            if f and b.id in self.boats: f(self, b, a[3])
        elif k == "play":
            c = a[1]; p.hand.remove(c); p.t -= c.t; p.s -= c.s
            self.log("play", me, c.name)
            if c.kind == STANDING: p.standing.append(c); self.reaura()
            f = c.on.get("play")
            if f: f(self, me, a[2])
        elif k == "dive":
            p.s -= R.dive_cost; b = self.boats[a[1]]; b.moved = True; self.log("dive", me); self.shift_depth(b, 1)
        elif k == "rise":
            b = self.boats[a[1]]; b.moved = True; self.log("rise", me); self.shift_depth(b, -1)
        elif k == "look":
            b = self.boats[a[1]]; w = 1 - b.side
            self.sides[w].s -= self.price(b); self.log("look", w, b.id[0] == "f"); self.find(b)
            if self.shot and a[1] not in self.boats: self.shot = None
            elif self.shot and not self.answerers(): self.land(None)
        elif k == "fire":
            b = self.boats[a[1]]; pw = self.power(b)
            dark = not self.seen(b)
            b.loaded = False; p.shots += 1
            self.log("fire", me, "flag" if a[2][0] == "f" else "boat", a[3], dark, b.depth)
            if a[3]: p.s -= 1
            else: b.found = True; b.known = True
            f = b.card.on.get("fire")
            if f: f(self, b, a[2])
            self.shot = (b.id, a[2], pw, a[3])
            who = self.answerers()
            if not who or (not self.seen(b) and self.sides[1 - me].s < self.price(b)): self.land(None)
        elif k == "pass": self.land(None)
        elif k == "answer": self.land(self.boats[a[1]])
    def land(self, guard):
        sh, tg, pw, silent = self.shot; self.shot = None
        a = self.boats[sh]; me = a.side
        if "oneshot" in a.card.keys: self.sink(a)
        t = guard or self.boats[tg]
        n = max(R.min_damage, pw - self.loss(a, t.depth)); back = 0
        if guard is not None:
            back = max(0, self.power(guard) - self.loss(guard, a.depth))
            if "escort" not in guard.card.keys: guard.loaded = False
            guard.found = True; guard.known = True
            self.log("answer", guard.side, guard.id == tg)
        over = n - t.left
        f = a.card.on.get("hit")
        self.hurt(t, n, "shot"); self.hurt(a, back, "shot")
        if t.id[0] == "f" and n > 0 and a.id in self.boats:
            f = a.card.on.get("hitflag")
            if f: f(self, a)
        if t.id not in self.boats:
            f = a.card.on.get("kill")
            if f and a.id in self.boats: f(self, a)
            if a.id in self.boats and "slip" in a.card.keys: self.hide(a)
            if over > 0 and "ram" in a.card.keys: self.hurt_flag(1 - me, over, "through")

def new_sea(deck_a, deck_b, seed):
    rng = random.Random(seed)
    s = Sea(); s.sides = []
    for d in (deck_a, deck_b):
        p = Side(); p.t = p.s = 0; p.library = list(d); rng.shuffle(p.library); p.hand = []
        p.wreck = []; p.standing = []; p.shots = p.jam = p.free = 0; s.sides.append(p)
    s.boats = {}; s.turn = 1; s.active = 0; s.shot = None; s.winner = None; s.cause = ""; s.shift = 0
    s.layers = frozenset(); s.flares = frozenset(); s.next = 0; s.stats = []; s.need = False; s.auras = (); s.relight()
    flag = Card("Flagship", BOAT, 0, 0, R.flag_power, R.hull, R.flag_floor, 0, frozenset(["flag"]))
    for i in (0, 1):
        b = s.boats["f%d" % i] = Boat("f%d" % i, flag, i, R.flag_at); b.known = True; b.fresh = False
    s.draw(0, R.hand0); s.draw(1, R.hand0 + R.second_card); s.sides[1].s += R.second_s
    s.begin()
    return s
