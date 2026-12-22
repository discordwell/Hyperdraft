"""Prototype bot: beam over own turn, then the foe's best shots back."""
import random
import core
from core import *

W = dict(hull=1.0, low=0.06, power=1.15, hull_b=0.55, body=0.5, dark=0.6, hand=1.4, t=0.6, s=0.45, stand=1.3, loaded=0.25, reach=0.25, flagdark=1.5)

def boat_value(sea, b):
    c = b.card
    if b.id[0] == "f":
        h = max(0, b.left)
        return h * W["hull"] - W["low"] * max(0, 12 - h) ** 2 + (W["flagdark"] if not sea.seen(b) else 0) + (0.4 if b.loaded else 0)
    if c.kind == MINE: return 1.0 * (c.t + c.s) + (0.5 if not sea.seen(b) else -0.5)
    p = sea.power(b) - b.temp
    v = W["body"] + W["power"] * p + W["hull_b"] * min(b.left, 8) + 0.6 * len(c.keys & {"silent", "homing", "pack", "escort"}) + c.on.get("value", 0)
    if "nofire" in c.keys: v = 0.4 + 0.45 * b.left + c.on.get("value", 0)
    if not sea.seen(b): v += W["dark"]
    v += W["reach"] * max(0, p - (0 if "homing" in c.keys else max(0, abs(b.depth - sea.boats["f%d" % (1 - b.side)].depth) - 1)))
    if b.loaded: v += W["loaded"] * (1 + (abs(b.depth - sea.boats["f%d" % b.side].depth) <= 1))
    return v

def side_value(sea, i):
    p = sea.sides[i]
    v = W["hand"] * len(p.hand) + W["t"] * min(p.t, 7) + 0.2 * max(0, p.t - 7) + W["s"] * min(p.s, 6) + 0.1 * max(0, p.s - 6)
    for c in p.standing: v += W["stand"] * (c.t + c.s) + c.on.get("value", 0)
    return v

def value(sea, me):
    if sea.winner is not None: return 1000.0 if sea.winner == me else -1000.0
    v = [side_value(sea, 0), side_value(sea, 1)]
    for b in sea.boats.values(): v[b.side] += boat_value(sea, b)
    return v[me] - v[1 - me]

def sig(sea, i):
    b = sea.boats.get(i)
    return i if b is None else (b.side, b.card.name, b.depth, b.damage, b.found, b.loaded, b.moved, b.plus, b.temp, b.more)
def distinct(sea, ms):
    got = set(); out = []
    for m in ms:
        k = m[0]
        if k == "fire": g = (k, sig(sea, m[1]), sig(sea, m[2]), m[3])
        elif k in ("dive", "rise", "look", "answer"): g = (k, sig(sea, m[1]))
        elif k == "launch" or k == "play": g = m[:-1] + (sig(sea, m[-1]) if isinstance(m[-1], str) else m[-1],)
        else: g = m
        if g in got: continue
        got.add(g); out.append(m)
    return out

def key(sea):
    p, q = sea.sides
    return (tuple(sorted((b.side, b.card.name, b.depth, b.damage, b.found, b.loaded, b.moved, b.plus, b.temp, b.fresh, b.more) for b in sea.boats.values())),
            p.t, p.s, q.t, q.s, len(p.hand), len(q.hand), tuple(sorted(c.name for c in sea.sides[sea.active].hand)), sea.active, sea.shot,
            len(p.standing), len(q.standing), sea.sides[sea.active].shots, sea.shift)

def settle(sea):
    """After a shot: the other side answers as well as it can see (one step deep)."""
    while sea.shot is not None and sea.winner is None:
        who = 1 - sea.active; best = None
        ms = distinct(sea, sea.moves())
        if len(ms) == 1: sea.do(ms[0]); continue
        for m in ms:
            n = sea.copy(); n.do(m)
            if m[0] == "look" and n.shot is not None:
                sub = None
                for m2 in n.moves():
                    n2 = n.copy(); n2.do(m2); v2 = value(n2, who)
                    if sub is None or v2 > sub[0]: sub = (v2, n2)
                v, n = sub
            else: v = value(n, who)
            if best is None or v > best[0]: best = (v, n)
        n = best[1]
        for f in Sea.__slots__:
            if f != "stats": setattr(sea, f, getattr(n, f))
    return sea

def reply(sea, me, limit=6):
    """The foe's shots after my turn: greedy, with looks; returns my value after."""
    foe = 1 - me
    if sea.winner is not None: return value(sea, me)
    cur = value(sea, foe)
    for _ in range(limit):
        best = None
        for m in distinct(sea, sea.moves()):
            if m[0] == "fire":
                n = sea.copy(); n.do(m); settle(n); v = value(n, foe)
            elif m[0] == "look":
                n = sea.copy(); n.do(m); b = n.boats.get(m[1])
                if b is None: continue
                v = None
                for a in list(n.boats.values()):
                    if a.side == foe and a.loaded and not a.fresh and "nofire" not in a.card.keys and n.power(a) - n.loss(a, b.depth) > 0:
                        n2 = n.copy(); n2.do(("fire", a.id, b.id, 0)); settle(n2); v2 = value(n2, foe)
                        if v is None or v2 > v[0]: v = (v2, n2)
                if v is None: continue
                v, n = v
            else: continue
            if v > cur + 0.3 and (best is None or v > best[0]): best = (v, n)
        if best is None: break
        cur, sea = best
        if sea.winner is not None: break
    return value(sea, me)

def redeal(sea, seat, rng):
    foe = 1 - seat; p = sea.sides[foe]
    hid = [b for b in sea.boats.values() if b.side == foe and not b.known]
    pool0 = p.library + p.hand + [b.card for b in hid]
    for _ in range(12):
        pool = pool0[:]; rng.shuffle(pool); got = {}
        for b in sorted(hid, key=lambda b: -b.depth):
            i = next((i for i, c in enumerate(pool) if c.kind in (BOAT, MINE) and c.t + c.s == b.paid and c.top <= b.depth <= c.floor), None)
            if i is None: break
            got[b.id] = pool.pop(i)
        else: break
    else:
        pool = p.library + p.hand; rng.shuffle(pool); got = {b.id: b.card for b in hid}
    for b in hid: b.card = got[b.id]
    sea.reaura()
    nh = len(p.hand); p.hand = pool[:nh]; p.library = pool[nh:]
    lib = sea.sides[seat].library; rng.shuffle(lib)

class Bot:
    def __init__(self, seat, seed, beam=6, keep=8, worlds=2, reply=True, depth=9):
        self.seat, self.rng = seat, random.Random(seed)
        self.beam, self.keep, self.worlds, self.use_reply, self.depth = beam, keep, worlds, reply, depth
        self.queue = []
    def world(self, sea):
        n = sea.copy(); redeal(n, self.seat, self.rng); return n
    def answer(self, sea):
        ms = sea.moves()
        if len(ms) == 1: return ms[0]
        tot = [0.0] * len(ms)
        for _ in range(self.worlds):
            w = self.world(sea)
            for i, m in enumerate(ms):
                n = w.copy(); n.do(m)
                if n.shot is not None: settle(n)
                tot[i] += reply(n, self.seat, 4) if self.use_reply and n.active != self.seat else value(n, self.seat)
        return ms[max(range(len(ms)), key=lambda i: (tot[i], -i))]
    def decide(self, sea):
        if sea.shot is not None: self.queue = []; return self.answer(sea)
        if self.queue:
            m = self.queue.pop(0)
            if m in sea.moves(): return m
            self.queue = []
        line = self.plan(sea)
        cut = []
        for m in line:
            cut.append(m)
            if m[0] in ("look", "fire", "end") or (m[0] == "play"): break
        self.queue = cut[1:]
        return cut[0]
    def plan(self, sea):
        me = self.seat; root = self.world(sea)
        ms = root.moves()
        if ms[0][0] == "take":
            best = None
            for m in ms:
                n = root.copy(); n.do(m); v = max((x[0] for x in self.lines(n)), default=0)
                if best is None or v > best[0]: best = (v, m)
            return [best[1]]
        cands = self.lines(root)
        cands.sort(key=lambda x: -x[0]); cands = cands[:self.keep]
        if not self.use_reply: return cands[0][1] + [("end",)]
        ws = [self.world(sea) for _ in range(self.worlds - 1)]
        best = None
        for v0, line, node in cands:
            tot = []
            n = node.copy(); n.do(("end",)); tot.append(reply(n, me))
            for w in ws:
                n = w.copy()
                for m in line:
                    if m not in n.moves(): break
                    n.do(m); settle(n)
                if n.winner is None: n.do(("end",))
                tot.append(reply(n, me))
            v = sum(tot) / len(tot)
            if best is None or v > best[0] + 1e-9: best = (v, line)
        return best[1] + [("end",)]
    def lines(self, root):
        me = self.seat
        out = [(value(root, me), [], root)]; seen = {key(root)}; front = [out[0]]
        for _ in range(self.depth):
            nxt = []
            for v, line, node in front:
                for m in distinct(node, node.moves()):
                    if m[0] == "end": continue
                    n = node.copy(); n.do(m); settle(n)
                    k = key(n)
                    if k in seen: continue
                    seen.add(k); nxt.append((value(n, me), line + [m], n))
            if not nxt: break
            nxt.sort(key=lambda x: -x[0]); front = [x for x in nxt[:self.beam] if x[2].winner is None]
            out += nxt[:self.beam]
        return out
