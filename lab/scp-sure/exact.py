"""The counter's own judge: does the side to decide surely win this turn, by its own moves, whatever is hidden or thrown?
An and-or search over the true rules in plain Python, apart from the bot's code. ``viewer`` says who looks (what that seat may not
see is a blank), ``me`` whose win is asked for. An unseen open door may be closed as any door not yet seen that the guards can pay."""
import base
from base import *
from src.engine.scp_core import Card, Run, Cell, JOB, TRAP, DOOR, WALL, MOST_HEAT, MAX_TURNS, SHOT
from src.ai.scp.bot import same
BT = Card("?t", "?", THIEVES, JOB, cost=99)
BG = Card("?g", "?", GUARDS, TRAP)
UD = Card("?d", "?", GUARDS, DOOR, door=WALL)
SPARE = 14
class Out(Exception): pass
class Dice:
    script, at, sizes, taken = [], 0, [], []
class J(Site):
    __slots__ = ("pool", "viewer", "me")
    def clone(self):
        s = J.__new__(J)
        s.cards, s.half, s.rng, s.turn, s.seat, s.acts = self.cards, self.half, self.rng, self.turn, self.seat, self.acts
        s.money, s.score = self.money[:], self.score[:]
        for k in ('hand', 'deck', 'gone', 'won', 'table'): v = getattr(self, k); setattr(s, k, [v[0][:], v[1][:]])
        s.cells = [c.clone() for c in self.cells]; s.shut, s.seen, s.plus, s.marks = set(self.shut), set(self.seen), dict(self.plus), set(self.marks)
        s.watch = self.watch[:]; s.run = self.run.clone() if self.run is not None else None; s.asks = self.asks[:]; s.once = set(self.once); s.flags = dict(self.flags)
        s.over, s.log, s.pool, s.viewer, s.me = self.over, None, self.pool, self.viewer, self.me
        return s
    def roll(self, n):
        if n <= 1: return 0
        d = Dice
        i = d.script[d.at] if d.at < len(d.script) else 0
        d.at += 1; d.sizes.append(n); d.taken.append(i); return i
    def shuffle(self, cards): pass
    def draw(self, side, n=1):
        for _ in range(n):
            if not self.deck[side]: return
            self.hand[side].append(self.deck[side].pop())
    def burn(self, n, why=""):
        h = self.hand[THIEVES]
        if n > len(h): h.clear(); self.finish(GUARDS, "burned out"); return
        lost = []
        for _ in range(n):
            kinds = sorted({self.cards[c].key for c in h}); k = kinds[self.roll(len(kinds))]
            c = next(c for c in h if self.cards[c].key == k); h.remove(c); self.gone[THIEVES].append(c); lost.append(c)
        if self.viewer == GUARDS and self.me == GUARDS:  # an unseen card that burns may be the worst for the guards
            for c in lost:
                if self.cards[c] is BT and self.pool:
                    k = self.pool[0]; self.pool = self.pool[1:]
                    if k == 'bell': self.draw(THIEVES, 2)
                    elif k == 'god': self.gone[THIEVES].remove(c); h.append(c)
                    elif k == 'injury': self.gain(THIEVES, 4)
        if lost: self._burnt(lost, n, why)
    def look(self, place):
        c = self.cells[place].card
        if c in self.seen or c < 0: return
        if self.viewer == THIEVES and any(d.key == 'portrait' for d in self.pool): self.burn(self.cells[place].heat, "card")
    def _open(self):
        """a thing nobody has seen behind the last door: it may be anything, so the line does not count"""
        p = self.run.place
        if self.me == THIEVES and ((p != OFFICE and self.cells[p].card not in self.seen) or (p == OFFICE and any(c not in self.seen for c in self.hand[GUARDS]))):
            self.finish(GUARDS, "unknown"); return
        if self.me == GUARDS and self.seat == THIEVES and p == OFFICE: self.finish(THIEVES, "office"); return
        Site._open(self)
def sight(s, viewer, me):
    """what ``viewer`` sees of ``s``"""
    j = up(down(s) if not isinstance(s, dict) else s, J); j.viewer, j.me = viewer, me
    cards = list(j.cards); real = j.cards; pool = []
    hid = lambda c: Site.hidden_from(j, viewer, c)
    where = {c: 'cell' for x in j.cells for c in [x.card]}; where.update({d: 'door' for x in j.cells for d in x.doors})
    for c, k in enumerate(real):
        if k.side != viewer and k.kind != 'boss' and hid(c):
            if viewer == THIEVES:
                if k.door or k.key == 'portrait': pool.append(k)
                cards[c] = UD if where.get(c) == 'door' else BG
            else:
                if k.key in ('bell', 'god', 'injury'): pool.append(k.key)
                cards[c] = BT
    if j.watch[THIEVES]: j.seen.update(j.hand[GUARDS])
    j.pool = tuple(sorted(pool, key=lambda k: k.key)) if viewer == THIEVES else tuple(sorted(pool, key=('bell', 'god', 'injury').index))
    n = len(cards); cards += [BG] * SPARE + [BT] * SPARE; j.cards = tuple(cards)
    j.deck[GUARDS] = sorted(j.deck[GUARDS]) + list(range(n, n + SPARE)); j.deck[THIEVES] = sorted(j.deck[THIEVES]) + list(range(n + SPARE, n + 2 * SPARE))
    return j
def turned(j, me):
    """the same sight, asked for the other side's win"""
    w = j.clone(); w.me = me
    if w.viewer == GUARDS and me == GUARDS: w.pool = j.pool
    return w
def outcomes(s, m):
    out, script, seen = [], [], set()
    while True:
        w = s.clone(); Dice.script, Dice.at, Dice.sizes, Dice.taken = script, 0, [], []
        w.do(m); sizes, taken = Dice.sizes, Dice.taken
        k = key(w)
        if k not in seen: seen.add(k); out.append(w)
        i = len(sizes) - 1
        while i >= 0 and taken[i] + 1 >= sizes[i]: i -= 1
        if i < 0: return out
        script = taken[:i] + [taken[i] + 1]
def key(s):
    ck = s.cards; names = lambda z: tuple(sorted(ck[c].key for c in z)); r = s.run
    return (s.turn, s.seat, s.acts, tuple(s.money), tuple(s.score), names(s.hand[0]), names(s.hand[1]), names(s.gone[0]), names(s.gone[1]), names(s.won[0]), names(s.won[1]),
            tuple((c.card, ck[c.card].key if c.card >= 0 else '', c.heat, tuple((d, ck[d].key, d in s.shut) for d in c.doors), c.laid >= s.turn, c.laid) for c in s.cells),
            tuple(sorted(s.table[0])), tuple(sorted(s.table[1])), tuple(sorted(s.plus.items())), tuple(sorted(s.marks)), tuple(sorted(c for x in s.cells for c in [x.card] if c in s.seen)), tuple(s.watch),
            None if r is None else (r.place, tuple(r.path), r.at, r.heat, r.met, r.purse, tuple(r.passed_by), r.trapped, r.dark, r.called, r.asked),
            tuple(s.asks), tuple(sorted(map(str, s.once))), tuple(sorted(s.flags.items())), s.over, tuple(k if isinstance(k, str) else k.key for k in s.pool))
def options(s):
    """the moves of whoever decides, one of each kind"""
    out, seen = [], set()
    for m in s.moves():
        if s.to_move()[1] == 'main':
            k = same(s, m)
            if m[0] == 'play' and s.cards[m[1]].key == 'fire': k = m[:1] + ('fire',) + m[2:]
        elif m[0] == 'drop': k = ('drop', s.cards[m[1]].key)
        else: k = m
        if k not in seen: seen.add(k); out.append(m)
    return out
def replies(s):
    """every world after an answer of the other side, hidden doors taking the form that hurts"""
    seat, kind = s.to_move(); out = []
    if kind == 'close':
        d, p = s.run.path[s.run.at], s.run.place
        if s.cards[d] is UD:
            for k in dict.fromkeys(x for x in s.pool if x.door):
                w = s.clone(); cs = list(w.cards); cs[d] = k; w.cards = tuple(cs); q = list(w.pool); q.remove(k); w.pool = tuple(q)
                if w.price(d, p) <= w.money[GUARDS]: out += outcomes(w, ('close',))
            return out + outcomes(s, ('leave',))
    if kind == 'press':
        c, p = s.asks[-1][2], s.asks[-1][3][0][1]
    for m in options(s): out += outcomes(s, m)
    return out
def worths(s, side, cells):
    n = sum(s.cards[x].key == 'colony' for x in s.won[side]); w = 0
    for c in cells:
        if s.cards[c].key == 'colony': n += 1; w += n
        else: w += s.cards[c].worth
    return w
class Exact:
    def __init__(self, nodes=60000): self.nodes, self.left, self.memo, self.short = nodes, nodes, {}, False
    def ask(self, j):
        """(sure win, line). ``j`` is a sight with ``me`` set"""
        self.left, self.memo, self.short = self.nodes, {}, False
        try: return self.wins(j)
        except Out: self.short = True; return False
    def hope(self, s):
        me = s.me; need = TARGET[me] - s.score[me]
        if me == THIEVES:
            if s.turn >= MAX_TURNS: return True
            cs = [c.card for c in s.cells if c.card in s.seen and s.cards[c.card].kind == MONSTER]
            office = [c for c in s.hand[GUARDS] if s.cards[c].kind == MONSTER and c in s.seen]
            if 'office' in s.once and not (s.run and s.run.place == OFFICE): office = []
            return s.seat == THIEVES and worths(s, me, cs + office[:4]) >= need
        if s.seat == GUARDS:
            cs = [c.card for p, c in enumerate(s.cells) if p and c.card >= 0 and s.cards[c.card].kind == MONSTER]
            if worths(s, me, cs) >= need: return True
            h = [s.cards[c].key for c in s.hand[GUARDS] + s.gone[GUARDS]] + [s.cards[c].key for c in cs]
            return 3 * h.count('broadcast') + 2 * h.count('knife') > len(s.hand[THIEVES])
        return s.run is not None
    def wins(self, s):
        if s.over is not None: return s.over[0] == s.me
        if not self.hope(s): return False
        me = s.me; seat, kind = s.to_move()
        if me == GUARDS and s.seat == THIEVES and s.run is None and not s.asks: return False
        if me == GUARDS and s.seat == GUARDS and s.flags.get('ending'): return False
        if me == THIEVES and s.seat == GUARDS: return False
        k = key(s)
        if k in self.memo: return self.memo[k] is not None
        self.left -= 1
        if self.left < 0: raise Out
        self.memo[k] = None
        if seat != me:
            ok = all(self.wins(w) for w in replies(s))
            if ok: self.memo[k] = ()
            return ok
        for m in self.order(s, options(s)):
            if all(self.wins(w) for w in outcomes(s, m)): self.memo[k] = m; return True
        return False
    def order(self, s, ms):
        me = s.me
        if s.to_move()[1] != 'main': return ms
        if me == THIEVES:
            ms = [m for m in ms if (m[0] != 'end' or s.turn >= MAX_TURNS) and not (m[0] == 'play' and s.cards[m[1]].key in ('photograph', 'press')) and not (m[0] == 'use' and s.cards[m[1]].key == 'ilya')]
            return sorted(ms, key=lambda m: 0 if m[0] == 'end' else 1 if m[0] == 'run' and s.cells[m[1]].card in s.seen else 2 if m[0] in ('play', 'use') else 3)
        moon = any(c.card >= 0 and s.cards[c.card].key == 'moon' for c in s.cells)
        ms = [m for m in ms if m[0] not in ('end', 'draw', 'door') and (moon or m[0] != 'lay') and not (m[0] == 'play' and s.cards[m[1]].kind == 'post' and not moon)]
        return sorted(ms, key=lambda m: ('lock', 'play', 'use', 'heat', 'gain', 'lay').index(m[0]))
    def line(self, s):
        """the sure line, as far as it goes without a choice of theirs"""
        out = []
        while s.over is None:
            m = self.memo.get(key(s))
            if not m: break
            out.append(say(s, m)); w = outcomes(s, m)
            if len(w) > 1: out.append('...'); break
            s = w[0]
        return out
def say(s, m):
    f = lambda x: s.cards[x].key if isinstance(x, int) and x >= 0 else x
    if m[0] in ('play', 'use', 'lay', 'door', 'drop', 'break', 'way'): return ' '.join(map(str, (m[0], f(m[1]), *m[2:])))
    return ' '.join(map(str, m))
def sure(s, seat, nodes=60000):
    """does ``seat``, which is to decide in the true position ``s``, surely win this turn? (yes, line, ran out of room)"""
    x = Exact(nodes); j = sight(s, seat, seat); ok = x.ask(j)
    return ok, x.line(j) if ok else None, x.short
# ---------------------------------------------------------------- the death that stands at the end of a turn
def dead(j, nodes=20000):
    """``j``: a sight in which the other side's turn has just begun: does it surely win, with what the viewer sees?"""
    x = Exact(nodes); w = j.clone(); w.me = j.seat
    ok = x.ask(w)
    return ok, (x.line(w) if ok else None)
class Stop:
    """looks for a line of this turn after which the other side has no sure win in sight"""
    def __init__(self, nodes=4000): self.left, self.memo, self.cache, self.short = nodes, {}, {}, False
    def ask(self, j):
        try: return self.ok(j)
        except Out: self.short = True; return False
    def ok(self, s):
        me = s.viewer
        if s.over is not None: return s.over[0] == me
        k = key(s)
        if s.seat != me: 
            if k not in self.cache: self.left -= 1; self.cache[k] = not dead(s, 3000)[0]
            return self.cache[k]
        if k in self.memo: return self.memo[k] is not None
        self.left -= 1
        if self.left < 0: raise Out
        self.memo[k] = None; seat, kind = s.to_move()
        if seat != me:
            if all(self.ok(w) for w in replies(s)): self.memo[k] = (); return True
            return False
        ms = options(s)
        if kind == 'drop': ms = ms[:2]
        if kind == 'main':
            ms = [m for m in ms if m[0] not in ('draw',) and not (m[0] == 'play' and s.cards[m[1]].key in ('photograph', 'press')) and not (m[0] == 'use' and s.cards[m[1]].key == 'ilya')]
            rank = {'end': 0, 'lock': 1, 'run': 2, 'play': 3, 'use': 4, 'door': 5, 'heat': 6, 'gain': 7, 'lay': 8}
            ms.sort(key=lambda m: rank[m[0]] + (4 if m[0] == 'run' and s.cells[m[1]].card not in s.seen else 0))
        for m in ms:
            if all(self.ok(w) for w in outcomes(s, m)): self.memo[k] = m; return True
        return False
    line = Exact.line
def stop(s, seat, nodes=4000):
    x = Stop(nodes); j = sight(s, seat, seat)
    j.me = seat
    ok = x.ask(j); return ok, x.line(j) if ok else None, x.short
def passed(s, seat):
    """what stands if ``seat`` ends its turn here (its first cards thrown away): the sight at the start of the other's turn"""
    j = sight(s, seat, seat)
    if j.to_move()[1] != 'main': return None
    w = outcomes(j, ('end',))[0]
    while w.over is None and w.to_move()[1] == 'drop': w = outcomes(w, w.moves()[0])[0]
    return w
