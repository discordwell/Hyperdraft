"""The exact search of one turn of Finance, for counting only. What the seat cannot see is a blank; the other side's face-down orders are every
set they can be (a belief: the worlds that look alike), and its blocks are every one it may make."""
import itertools, sys
from heapq import heappush, heappop
from src.engine import finance_core as C
from src.engine.finance_core import HIDDEN, TRADER, SLIPS, TRAMPLES, FAST, FIXTURE
BLANK = C.Card('?', C.ORDER, 99); del C.CARDS['?']
stats = {'capped': 0}
EXTRA = None  # a second opinion on whether a floor is lost

def worlds(f, seat, most=60):
    """What the match may be, as ``seat`` sees it."""
    foe = 1 - seat
    g = f.copy()
    for i, s in enumerate(g.seats):
        s.library = [(f'?{i}l{n}', BLANK) for n in range(len(s.library))]
    g.seats[foe].hand = [(f'?h{n}', BLANK) for n in range(len(g.seats[foe].hand))]
    down = g.seats[foe].hidden
    if not down: return [g]
    t = f.seats[foe]
    pool = sorted({c.name: c for _, c in t.hand + t.library + [(h.id, h.card) for h in t.hidden] if c.kind == HIDDEN}.items())
    out = []
    for some in itertools.permutations([c for _, c in pool], len(down)):
        w = g.copy()
        w.seats[foe].hidden = [C.Piece(h.id, c, foe, foe) for h, c in zip(down, some)]
        out.append(w)
    return out

def pkey(p):
    return (p.card.name, p.owner, p.debt, p.fresh, p.attack, p.health, p.now_attack, p.now_health, p.damage, p.spent, p.new, tuple(sorted(p.words)),
            tuple(sorted(p.now_words)), p.used, p.mark, p.link or '', p.credit, tuple([g[1].name for g in p.gear]))

def key(f):
    """What a player sees: of worlds that differ only in what lies face down, the same."""
    out = []
    for s in f.seats:
        out.append((s.capital, s.cash, tuple(sorted([c.name for i, c in s.hand])), len(s.library), s.dry, s.orders, s.lost,
                    tuple(sorted([pkey(p) for p in s.floor])), tuple(sorted([pkey(p) for p in s.fixtures])), len(s.hidden),
                    tuple(sorted([c.name for _, c in s.discard]))))
    ask = tuple(sorted(c.name for _, c in f.ask.options)) if f.ask else None
    return (out[0], out[1], f.phase, f.fought, tuple(f.extra), tuple(f.tape[f.day:f.day + 4]), ask, f.active, tuple(sorted(f.sent)))

def moves(f):
    """Every move, one of those that come to the same; an attack is one step."""
    kinds = {}
    for s in f.seats:
        for p in s.floor + s.fixtures: kinds[p.id] = (p.seat, pkey(p))
        for p in s.hidden: kinds[p.id] = p.id
        for i, c in s.hand: kinds[i] = c.name
        for i, c in s.discard: kinds.setdefault(i, c.name)
    seen = set(); out = []
    for m, _ in C.legal(f):
        if m[0] in ('send', 'back', 'fight', 'end'): continue
        if m[0] == 'pick': k = ('pick', f.ask.options[m[1]][1].name)
        elif m[0] in ('play', 'use'): k = (m[0], kinds[m[1]], tuple([kinds.get(a, a) for a in m[2]]))
        else: k = (m[0], kinds[m[1]], m[2])
        if k in seen: continue
        seen.add(k); out.append((m,))
    if f.ask is None and not f.fought and f.phase == 'main':
        me = f.active
        ready = [p for p in f.seats[me].floor if f.can_attack(p)]
        sets = set()
        if len(ready) <= 6:
            for n in range(1, len(ready) + 1):
                for c in itertools.combinations(ready, n):
                    k = tuple(sorted([kinds[p.id] for p in c]))
                    if k not in sets: sets.add(k); out.append(tuple([('send', p.id) for p in c]) + (('fight',),))
        else:
            for c in [ready] + [[p] for p in ready] + [[q for q in ready if q is not p] for p in ready]:
                out.append(tuple([('send', p.id) for p in c]) + (('fight',),))
    return out

def blockings(f, cap=4000):
    """Every way to block, those that stop most first."""
    foe = 1 - f.active
    att = [f.find(c) for c in f.sent]
    free = [b for b in f.seats[foe].floor if any(f.can_block(b, a) for a in att)]
    auras = f.auras()
    att = sorted([a for a in att if a is not None], key=lambda a: -f.attack(a, auras))
    bk = {b.id: pkey(b) for b in free}
    out = [({}, 0)]
    for a in att:
        n = f.attack(a, auras); nxt = []
        for got, st in out:
            used = set(got.values()); seen = set()
            for b in free:
                if b.id in used or bk[b.id] in seen or not f.can_block(b, a): continue
                seen.add(bk[b.id])
                stop = n if not f.has(a, TRAMPLES) else min(n, max(0, f.health(b, auras)))
                nxt.append(({**got, a.id: b.id}, st + stop))
            nxt.append((got, st))
        if len(nxt) > cap:
            nxt.sort(key=lambda x: -x[1]); nxt = nxt[:cap]; stats['capped'] += 1
        out = nxt
    out.sort(key=lambda x: -x[1])
    return [b for b, _ in out]

def est(f, me):
    """About the Capital ``me``, on the move, can still take from them this turn."""
    s, t = f.seats[me], f.seats[1 - me]
    auras = f.auras(); hand = {}
    for i, c in s.hand:
        if c is not BLANK: hand[c.name] = hand.get(c.name, 0) + 1
    rooms = [(p, f.room(p)) for p in s.floor]
    cash = s.cash + sum(r for _, r in rooms)
    big = 0; ready = []; total = 0
    for p, r in rooms:
        a = f.attack(p, auras) + r; big = max(big, a); total += a
        if not f.fought and f.can_attack(p): ready.append((a + (3 if p.card.name == 'Lone Wolf' else 0), f.has(p, SLIPS) or (p.card.name == 'Grasshopper'), f.has(p, TRAMPLES)))
        elif not f.fought and not p.spent and 'Rocket Boots' in hand: ready.append((a + 3, f.has(p, SLIPS), f.has(p, TRAMPLES)))
    if not f.fought:
        for i, c in s.hand:
            if c.kind == TRADER and FAST in c.keywords and c.cost <= cash: ready.append((c.attack + c.credit, False, False)); big = max(big, c.attack + c.credit)
    extra = 0.0
    if 'Overdraft' in hand and s.floor: extra += 3 * hand['Overdraft']; cash += 3 * hand['Overdraft']
    if 'To the Moon' in hand and big: extra += max([p.debt + r for p, r in rooms] or [0]); cash += 2
    walls = sum(1 for b in t.floor if not b.spent and 'no block' not in b.now_words) - hand.get('Bluff', 0) - hand.get('Forced Sale', 0) - hand.get('Short Sale', 0)
    n = 0
    for a, sl, tr in sorted(ready, reverse=True):
        if sl or walls <= 0: n += a
        else:
            walls -= 1
            if tr: n += a / 2
    burn = [x for x in ((2, big if s.floor else 0) if 'Pump and Dump' in hand else None, (1, max([p.debt + r for p, r in rooms] or [-2]) + 2) if 'Default' in hand else None,
                        (1, big) if 'After Hours' in hand else None, (2, big) if 'Stock Split' in hand else None) if x]
    left = cash
    for c, v in sorted(burn, key=lambda x: -x[1]):
        if c <= left: left -= c; n += v
    n += extra if (ready or burn) else 0
    if f.fought and not burn: n = 0
    for p in s.floor:
        if p.card.name in ('Hyena',): n += 2 * (len(s.floor) - 1 if burn or 'Black Swan' in hand or not f.fought else 0)
        if p.card.name == 'Zombie Company': n += p.debt + f.room(p) if burn or not f.fought else 0
    if t.debt or not f.fought:
        for p in s.floor:
            if p.card.name == 'Grizzly': n += 3 * len(t.floor)
    return n

class Search:
    def __init__(self, me, nodes): self.me, self.left, self.turn = me, nodes, None

    def step(self, belief, mv):
        """The things that can lie there after ``mv`` that are not won already, each a belief; None when one of them is lost."""
        me = self.me; groups = {}
        for w in belief:
            g = w.copy()
            for m in mv:
                if C.apply(g, m) is not None: return None
            ends = [g]
            if g.winner is None and g.phase == 'block': 
                ends = []
                bl = blockings(g)
                for b in bl:
                    h = g.copy(); h.blocks = dict(b); C._resolve(h); ends.append(h)
            for h in ends:
                self.left -= 1
                if h.winner is not None:
                    if h.winner != me: return None
                    continue
                k = key(h)
                groups.setdefault(k, []).append(h)
        return list(groups.values())

    def goal(self, belief):
        """None: to be gone on with; else the last steps that do it."""
        for w in belief:
            g = w.copy()
            if g.ask is not None: return None
            C.apply(g, ('end',)); self.left -= 1
            if g.winner != self.me: return None
        return ((('end',),),)

    def far(self, belief): return max(belief[i].seats[1 - self.me].capital for i in range(len(belief))) - est(belief[0], self.me)

    def line(self, belief, depth=0):
        got = self.goal(belief)
        if got: return list(got[0:1])
        met = {key(belief[0])}; n = 0
        x = self.far(belief)
        deep, broad, taken = [(x, 0, belief, ())], [(x, 0, belief, ())], set()
        while deep and self.left > 0:
            q = broad if len(taken) % 2 else deep
            _, i, here, line = heappop(q)
            while i in taken and q: _, i, here, line = heappop(q)
            if i in taken: break
            taken.add(i)
            for mv in moves(here[0]):
                if self.left <= 0: break
                groups = self.step(here, mv)
                if groups is None: continue
                if not groups: return list(line) + [mv]
                if len(groups) == 1:
                    b = groups[0]; k = key(b[0])
                    if k in met: continue
                    met.add(k)
                    if b[0].ask is None:
                        got = self.goal(b)
                        if got: return list(line) + [mv] + list(got)
                    n += 1; x = self.far(b)
                    heappush(deep, (x - 0.6 * len(line), n, b, line + (mv,))); heappush(broad, (x + 0.5 * len(line), n, b, line + (mv,)))
                    continue
                if depth > 2: continue
                groups.sort(key=lambda b: -self.far(b))
                if self.far(groups[0]) > 12: continue
                subs = []
                for b in groups:
                    keep = self.left; self.left = min(keep, 400 if depth else 1500); had = self.left
                    got = self.line(b, depth + 1)
                    self.left = keep - (had - self.left)
                    if got is None: break
                    subs.append(got)
                else: return list(line) + [mv, ('EACH OF', len(groups), subs[0])]
        return None

def sure(f, seat, nodes):
    """A sure win of ``seat``, on the move, from ``f`` in this turn; (line or None, whether everything was looked at)."""
    ws = worlds(f, seat); s = Search(seat, nodes)
    x = s.far(ws)
    if x > 25: s.left = min(nodes, 600)
    elif x > 14: s.left = min(nodes, 4000)
    n = s.left
    got = s.line(ws)
    return got, n - s.left, x

def doomed(f, viewer, nodes=6000):
    """At the start of the other side's turn: what it surely does to ``viewer`` with what lies in sight; ``viewer``'s own orders are what they are."""
    foe = 1 - viewer
    if f.winner is not None: return ['over'] if f.winner == foe else None
    g = f.copy()
    for i, s in enumerate(g.seats): s.library = [(f'?{i}l{n}', BLANK) for n in range(len(s.library))]
    g.seats[foe].hand = [(f'?h{n}', BLANK) for n in range(len(g.seats[foe].hand))]
    s = Search(foe, nodes)
    if s.far([g]) > 14: s.left = min(nodes, 300)
    return s.line([g])

class Stop(Search):
    """A line after whose end nothing in sight kills ``me``."""
    def safe(self, belief, nodes):
        for w in belief:
            g = w.copy()
            if g.ask is not None: return False
            C.apply(g, ('end',)); self.left -= 5
            if doomed(g, self.me, nodes) or nodes > 1500 and EXTRA is not None and EXTRA(g, self.me): return False
        return True
    def order(self, belief):
        g = belief[0].copy(); 
        if g.ask is not None: return 0
        C.apply(g, ('end',))
        if g.winner is not None: return -100 if g.winner == self.me else 100
        return est(g, 1 - self.me) - g.seats[self.me].capital
    def find(self, belief, depth=0):
        if self.safe(belief, 1500) and self.safe(belief, 12000): return [(('end',),)]
        met = {key(belief[0])}; n = 0; q = [(0, 0, belief, ())]
        while q and self.left > 0:
            _, _, here, line = heappop(q)
            for mv in moves(here[0]):
                if self.left <= 0: break
                groups = self.step(here, mv)
                if groups is None: continue
                if not groups: return list(line) + [mv]
                if len(groups) == 1:
                    b = groups[0]; k = key(b[0])
                    if k in met: continue
                    met.add(k)
                    x = self.order(b)
                    if x < 20 and self.safe(b, 1500) and self.safe(b, 12000): return list(line) + [mv, (('end',),)]
                    n += 1; heappush(q, (x + 0.3 * len(line), n, b, line + (mv,)))
                    continue
                if depth > 0 or len(groups) > 80: continue
                groups.sort(key=lambda b: -self.order(b)); subs = []
                for b in groups:
                    keep = self.left; self.left = min(keep, 150); had = self.left
                    got = self.find(b, 1); self.left = keep - (had - self.left)
                    if got is None: break
                    subs.append(got)
                else: return list(line) + [mv, ('EACH OF', len(groups), subs[0])]
        return None

def stop(f, seat, nodes=6000):
    return Stop(seat, nodes).find(worlds(f, seat))

def mine_doomed(W, f, seat, nodes):
    """The bot's own search as a second opinion."""
    if f.winner is not None: return f.winner != seat
    return W.Search(1 - seat, nodes, []).line([W.blind(f, seat)]) is not None
