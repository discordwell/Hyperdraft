"""Prototype of the world rules, to test the idea cheaply."""
from __future__ import annotations
import random
from dataclasses import dataclass, field

LEVELS, WIDE = 4, 7
N = LEVELS * WIDE
MATS = "wsird"
FULL = {"w": "wood", "s": "stone", "i": "iron", "r": "redstone", "d": "diamond", "k": "dark"}
BLOCK = {  # kind: (swings to break, material, amount)
    "tree": (1, "w", 2), "stone": (1, "s", 1), "iron": (2, "i", 2), "redstone": (2, "r", 2),
    "diamond": (3, "d", 2), "obsidian": (4, "s", 2), "wall": (1, "s", 1), "rich": (3, "i", 3), "mother": (3, "d", 3), "chest": (1, "w", 1)}


@dataclass(frozen=True)
class Rules:
    day: int = 2
    night: int = 2
    draw: int = 1
    hand0: int = 5
    hp: int = 20
    dark_pays: bool = True      # monsters are paid with the dark
    torches: bool = True
    regrow: bool = True
    burn: int = 3
    torch_wide: int = 1
    blind: bool = False
    folk_anywhere: bool = True  # folk in any lit place you can walk to; else only at your doors
    monsters_anywhere: bool = True
    hold: str = 'fade'          # budget | cap | fade
    first: int = 0
    folk_half: bool = False
    wall_back: bool = True
    chest: bool = False


def cost(text: str) -> dict:
    out, n = {}, ""
    for ch in text:
        if ch.isdigit(): n += ch
        else: out[ch] = int(n); n = ""
    return out


@dataclass(frozen=True)
class Card:
    name: str; side: str; cost: dict; atk: int; hp: int
    pace: int = 1; reach: int = 1; kw: frozenset = frozenset()
    play: object = None; die: object = None; turn: object = None


class Mob:
    __slots__ = ("id", "card", "owner", "p", "atk", "hp", "top", "walked", "struck", "fresh")
    def copy(self):
        m = Mob.__new__(Mob)
        m.id, m.card, m.owner, m.p, m.atk, m.hp, m.top, m.walked, m.struck, m.fresh = (
            self.id, self.card, self.owner, self.p, self.atk, self.hp, self.top, self.walked, self.struck, self.fresh)
        return m


class Seat:
    __slots__ = ("hp", "mats", "hand", "lib", "pick", "sword", "swings", "spent")
    def copy(self):
        s = Seat.__new__(Seat)
        s.hp, s.mats, s.hand, s.lib, s.pick, s.sword, s.swings, s.spent = (
            self.hp, list(self.mats), list(self.hand), self.lib, self.pick, self.sword, self.swings, self.spent)
        return s


class World:
    __slots__ = ("rules", "block", "crack", "torch", "here", "mobs", "seats", "turn", "me", "clock", "over", "n", "stats", "lit_", "grow")
    def copy(self):
        w = World.__new__(World)
        w.rules = self.rules
        w.block, w.crack, w.torch, w.here = self.block[:], self.crack[:], self.torch[:], self.here[:]
        w.mobs = {k: m.copy() for k, m in self.mobs.items()}
        w.seats = [self.seats[0].copy(), self.seats[1].copy()]
        w.turn, w.me, w.clock, w.over, w.n, w.stats, w.lit_, w.grow = (
            self.turn, self.me, self.clock, self.over, self.n, None, self.lit_, self.grow)
        return w


def new(cards, decks, seed, rules=Rules()):
    rng = random.Random(seed)
    w = World.__new__(World)
    w.rules = rules
    half = [["", "tree", "", "tree"],
            ["stone", "stone", rng.choice(["iron", "stone"]), "rich"],
            ["stone", "iron", rng.choice(["redstone", "iron"]), ""],
            ["stone", "redstone", rng.choice(["diamond", "redstone"]), "mother"]]
    w.block = [b for row in half for b in row + row[2::-1]]
    if rules.chest: w.block[17] = 'chest'
    w.grow = tuple(i for i, b in enumerate(w.block) if b == "tree")
    w.crack, w.torch, w.here = [0] * N, [0] * N, [None] * N
    w.mobs, w.seats = {}, []
    for s in (0, 1):
        lib = list(decks[s]); rng.shuffle(lib)
        x = Seat.__new__(Seat)
        x.hp, x.mats, x.pick, x.sword, x.swings, x.spent = rules.hp, [1, 1, 0, 0, 0], 1, 1, 0, 0
        k = rules.hand0 + s
        x.hand, x.lib = lib[:k], tuple(lib[k:])
        w.seats.append(x)
    w.turn, w.me, w.clock, w.over, w.n, w.stats, w.lit_ = 0, 0, 0, None, 0, {}, None
    begin(w)
    return w


def night(w): return w.clock % (w.rules.day + w.rules.night) >= w.rules.day
def note(w, key, n=1):
    if w.stats is not None: w.stats[key] = w.stats.get(key, 0) + n

def lit(w):
    if w.lit_ is None:
        out = [False] * N
        if not night(w):
            for i in range(WIDE): out[i] = True
        r = w.rules.torch_wide
        for p, t in enumerate(w.torch):
            if t:
                x = p % WIDE
                for d in range(-r, r + 1):
                    if 0 <= x + d < WIDE: out[p + d] = True
        for m in w.mobs.values():
            if "glow" in m.card.kw: out[m.p] = True
        w.lit_ = out
    return w.lit_

def dark(w):
    l = lit(w); b = w.block
    return sum(1 for p in range(N) if not b[p] and not l[p])

def ahead(w):
    """dark places when the seat that is not moving now, or the mover next time, starts: (now, a round on)"""
    d = dark(w)
    R = w.rules; n = R.day + R.night; now = night(w); then = (w.clock + 1) % n >= R.day
    if now == then: return d, d
    s = 0
    for p in range(WIDE):
        if w.block[p]: continue
        near = any(w.torch[q] for q in range(max(0, p - R.torch_wide), min(WIDE, p + R.torch_wide + 1)))
        if not near: s += 1
    return d, d + s if then else d - s

def held(w, s): return sum(m.card.cost.get("k", 0) for m in w.mobs.values() if m.owner == s)

def door(s): return 0 if s == 0 else WIDE - 1

def reach_of(w, s):
    """Open places seat s can walk to from its doors, past no enemy."""
    out, d = [], 1 if s == 0 else -1
    for lv in range(LEVELS):
        x = door(s)
        while 0 <= x < WIDE:
            p = lv * WIDE + x
            if w.block[p]: break
            h = w.here[p]
            if h and w.mobs[h].owner != s: break
            out.append(p); x += d
    return out

def faces(w, s):
    out, d = [], 1 if s == 0 else -1
    for lv in range(LEVELS):
        x = door(s)
        while 0 <= x < WIDE:
            p = lv * WIDE + x
            if w.block[p]: out.append(p); break
            h = w.here[p]
            if h and w.mobs[h].owner != s: break
            x += d
    return out

def begin(w):
    s = w.seats[w.me]
    if w.rules.hold == "fade":
        d = dark(w)
        while held(w, w.me) > d:
            mine = [m for m in w.mobs.values() if m.owner == w.me and m.card.side == "dark"]
            m = min(mine, key=lambda m: (m.atk * 1.0 + m.hp * .6 + (2 if abs(m.p % WIDE - door(1 - w.me)) == 0 else 0)) / m.card.cost["k"])
            del w.mobs[m.id]; w.here[m.p] = None; s.hand.append(m.card); note(w, "fade")
    s.swings, s.spent = s.pick + 1, 0
    for m in list(w.mobs.values()):
        if m.owner == w.me:
            m.walked = m.struck = m.fresh = False
            if m.card.turn: m.card.turn(w, m)
    for _ in range(w.rules.draw + (0 if w.turn else 0)):
        if s.lib and len(s.hand) < 10: s.hand.append(s.lib[0]); s.lib = s.lib[1:]

def steps(w, m):
    """places the mob may end a walk on: {place: steps}"""
    start = m.p
    if m.walked or m.fresh: return {start: 0}
    seen, edge, home = {start: 0}, [start], door(m.owner)
    fly = "fly" in m.card.kw
    for n in range(1, m.card.pace + 1):
        nxt = []
        for p in edge:
            x = p % WIDE
            near = []
            if x > 0: near.append(p - 1)
            if x < WIDE - 1: near.append(p + 1)
            if x == home: near += [lv * WIDE + home for lv in range(LEVELS)]
            for q in near:
                if q in seen or w.block[q]: continue
                h = w.here[q]
                if h and w.mobs[h].owner != m.owner and not fly: continue
                seen[q] = n; nxt.append(q)
        edge = nxt
    return {p: n for p, n in seen.items() if p == start or not w.here[p]}

def strikes(w, m, stand=None):
    """{target: standing place}: mob ids, 'house', or 'b<place>'"""
    if m.struck or m.fresh or m.atk <= 0: return {}
    out = {}
    foe_door = door(1 - m.owner)
    r = m.card.reach
    for p, n in sorted((stand or steps(w, m)).items(), key=lambda t: t[1]):
        x, lv = p % WIDE, p // WIDE
        for d in (1, -1):
            for k in range(1, r + 1):
                y = x + d * k
                if y < 0 or y >= WIDE:
                    if (y < 0) == (foe_door == 0): out.setdefault("house", p)
                    break
                q = lv * WIDE + y
                if w.block[q]:
                    if k == 1: out.setdefault("b%d" % q, p)
                    break
                h = w.here[q]
                if h:
                    if w.mobs[h].owner != m.owner: out.setdefault(h, p)
                    break
    return out

def legal(w):
    if w.over is not None: return []
    s, me, R = w.seats[w.me], w.me, w.rules
    out = []
    reach = reach_of(w, me)
    if s.swings:
        out += [("dig", p) for p in faces(w, me)]
        for lv in range(LEVELS):
            h = w.here[lv * WIDE + door(me)]
            if h and w.mobs[h].owner != me: out.append(("punch", h))
    if s.mats[1]:
        out += [("wall", p) for p in reach if not w.here[p]]
    if R.torches and s.mats[0]:
        l = lit(w)
        out += [("torch", p) for p in reach if not w.torch[p] and not (l[p] and not (p < WIDE))]
    if s.pick < 4:
        m = (1, 2, 4)[s.pick - 1]
        if s.mats[m] >= 3: out.append(("pick",))
    if s.sword == 1 and s.mats[2] >= 2: out.append(("sword",))
    l, d = lit(w), dark(w) - (s.spent if R.hold == 'budget' else held(w, me))
    seen = set()
    for c in s.hand:
        if c.name in seen: continue
        seen.add(c.name)
        if not all((d if k == "k" else s.mats[MATS.index(k)]) >= n for k, n in c.cost.items()): continue
        if c.side == "dark":
            pool = range(N) if R.monsters_anywhere else reach
            out += [("play", c.name, p) for p in pool if not w.block[p] and not w.here[p] and not l[p]]
        else:
            pool = [p for p in reach if abs(p % WIDE - door(me)) <= 3] if R.folk_half else reach if R.folk_anywhere else [p for p in reach if p % WIDE == door(me)]
            out += [("play", c.name, p) for p in pool if not w.here[p] and l[p]]
    for m in w.mobs.values():
        if m.owner != me or m.fresh: continue
        st = steps(w, m)
        if not m.walked and not m.struck: out += [("walk", m.id, p) for p in st if p != m.p]
        out += [("strike", m.id, t) for t in strikes(w, m, st)]
    out.append(("end",))
    return out

def breakb(w, p, who, swings):
    kind = w.block[p]
    hard, mat, amt = BLOCK[kind]
    w.crack[p] += swings
    if w.crack[p] >= hard:
        w.block[p], w.crack[p], w.lit_ = "", 0, None
        if who is not None and (kind != "wall" or w.rules.wall_back): w.seats[who].mats[MATS.index(mat)] += amt
        if kind == "chest" and who is not None:
            for _ in range(2):
                z = w.seats[who]
                if z.lib: z.hand.append(z.lib[0]); z.lib = z.lib[1:]
        note(w, "broke_" + kind)
        return True
    return False

def hurt(w, m, n, by=None):
    m.hp -= n
    if m.hp <= 0 and m.id in w.mobs:
        del w.mobs[m.id]; w.here[m.p] = None; w.lit_ = None
        note(w, "deaths")
        if m.card.die: m.card.die(w, m)

def hit_house(w, s, n, via):
    w.seats[s].hp -= n
    note(w, "dmg_" + via, n)
    if w.seats[s].hp <= 0 and w.over is None: w.over = 1 - s

def put(w, card, owner, p):
    m = Mob.__new__(Mob)
    w.n += 1
    m.id, m.card, m.owner, m.p, m.atk, m.hp, m.top = "m%d" % w.n, card, owner, p, card.atk, card.hp, card.hp
    m.walked = m.struck = False; m.fresh = "quick" not in card.kw
    w.mobs[m.id] = m; w.here[p] = m.id; w.lit_ = None
    if w.torch[p] and w.torch[p] != owner + 1: w.torch[p] = 0
    return m

def go(w, m, p):
    w.here[m.p] = None; w.here[p] = m.id; m.p = p
    if w.torch[p] and w.torch[p] != m.owner + 1: w.torch[p] = 0; note(w, "torch_out")
    w.lit_ = None

def power(w, m):
    a = m.atk
    if "nightly" in m.card.kw and night(w): a += 1
    return a

def apply(w, a):
    k, s, me = a[0], w.seats[w.me], w.me
    if k == "dig":
        s.swings -= 1; note(w, "dig"); breakb(w, a[1], me, 1)
    elif k == "punch":
        s.swings -= 1; note(w, "punch"); hurt(w, w.mobs[a[1]], s.sword)
    elif k == "wall":
        s.mats[1] -= 1; w.block[a[1]] = "wall"; w.torch[a[1]] = 0; w.lit_ = None; note(w, "wall")
    elif k == "torch":
        s.mats[0] -= 1; w.torch[a[1]] = me + 1; w.lit_ = None; note(w, "torch")
    elif k == "pick":
        s.mats[(1, 2, 4)[s.pick - 1]] -= 3; s.pick += 1; s.swings += 1; note(w, "pick%d" % s.pick)
    elif k == "sword":
        s.mats[2] -= 2; s.sword = 3; note(w, "sword")
    elif k == "play":
        i = next(i for i, c in enumerate(s.hand) if c.name == a[1])
        c = s.hand.pop(i)
        for m, n in c.cost.items():
            if m == "k": s.spent += n
            else: s.mats[MATS.index(m)] -= n
        note(w, "play_" + c.side); note(w, "play_%s_%s" % (c.side, "night" if night(w) else "day"))
        lv, x = a[2] // WIDE, a[2] % WIDE
        note(w, "played_far" if abs(x - door(me)) > 3 else "played_near")
        if c.side == "dark" and lv: note(w, "monster_in_tunnel")
        m = put(w, c, me, a[2])
        if c.play: c.play(w, m)
    elif k == "walk":
        m = w.mobs[a[1]]; go(w, m, a[2]); m.walked = True; note(w, "walk")
    elif k == "strike":
        m = w.mobs[a[1]]; t = a[2]
        spot = strikes(w, m)[t]
        if spot != m.p: go(w, m, spot)
        m.walked = m.struck = True
        n = power(w, m)
        if t == "house": hit_house(w, 1 - me, n, "surface" if m.p < WIDE else "tunnel"); note(w, "dmg_by_" + m.card.side, n); note(w, "dmg_night" if night(w) else "dmg_day", n)
        elif t[0] == "b":
            q = int(t[1:]); breakb(w, q, me, 2 if "breaker" in m.card.kw else 1); note(w, "bash")
        else:
            e = w.mobs[t]; note(w, "fights")
            back = power(w, e) if abs(e.p - m.p) <= e.card.reach else 0
            hurt(w, e, n)
            if back: hurt(w, m, back)
        if "blast" in m.card.kw and m.id in w.mobs: hurt(w, m, 99)
    elif k == "end":
        finish(w)
    return w

def finish(w):
    R = w.rules
    w.turn += 1; w.me = 1 - w.me
    if w.turn % 2 == 0:
        was = night(w); w.clock += 1; w.lit_ = None
        cyc = w.clock % (R.day + R.night)
        if was and not night(w):
            note(w, "dawns")
            if R.regrow:
                for p in w.grow:
                    if not w.block[p] and not w.here[p]: w.block[p] = "tree"; w.torch[p] = 0
        if not night(w):
            for m in list(w.mobs.values()):
                if "undead" in m.card.kw and m.p < WIDE: note(w, "burned"); hurt(w, m, R.burn)
    begin(w)
