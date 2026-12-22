"""The judge of the counter: exact over the last rounds, with only what `me` may see.

sure(h, me)  : me has a plan that wins whatever the hidden cats are and whatever they choose (hidden cats play as badly for me as they can).
dead(h, me)  : in every deal of what me cannot see, they win against anything me does (both sides see everything in a deal).
Both by plain recursion over the engine's own moves; no bound on the work unless `room` is given.
"""
from itertools import combinations
from src.engine import cat_house as E

class Full(Exception): pass

class Sure:
    def __init__(self, me, room=None):
        self.me, self.them, self.room, self.n, self.memo = me, 1 - me, room, 0, {}

    # -- what is hidden
    def hidden(self, h):  # their hand, unseen
        s = h.seen[self.me]
        return [c for c in h.hand[self.them] if not s >> c & 1]

    def holding(self, h, cats):
        """h with `cats` for the hidden part of their hand (the rest of the pool is their library)."""
        w = h.copy(); s = h.seen[self.me]
        known = [c for c in h.hand[self.them] if s >> c & 1]
        pool = [c for c in h.hand[self.them] if not s >> c & 1] + h.library[self.them]
        w.hand[self.them] = known + list(cats)
        w.library[self.them] = [c for c in pool if c not in cats]
        return w

    def with_card(self, h, c):
        """h with the hidden cat c in their hand."""
        hid = self.hidden(h)
        if c in hid: return h.copy()
        return self.holding(h, [c] + hid[1:])

    def after(self, h, move):
        """Every position that may follow `move` as far as chance (either library, their hand seen) goes."""
        self.n += 1
        if self.room is not None and self.n > self.room: raise Full
        t = h.trick
        outs = []
        orders = [None]
        if h.phase == E.ANSWER:
            c = move >> 2
            if any(h.cats[x].power.brings is not None for x in (t.lead, c)):
                orders = [(s, x) for s in (0, 1) for x in h.library[s]] or [None]
        elif h.phase == E.PLACE and h.cats[t.best].power.brings is not None:
            orders = [(s, x) for s in (0, 1) for x in h.library[s]] or [None]
        for o in orders:
            w = h.copy()
            if o is not None:
                s, x = o
                w.library[s].remove(x); w.library[s].insert(0, x)
            hid = self.hidden(w)
            r = w.round
            E.play(w, move)
            left = [c for c in hid if c in w.hand[self.them]]
            if left and w.phase != E.OVER and w.round != r and all(w.seen[self.me] >> c & 1 for c in left):
                # their hand came into view: it may be any
                for c in left: w.seen[self.me] &= ~(1 << c)
                pool = left + w.library[self.them]
                for cs in combinations(sorted(pool), len(left)):
                    v = self.holding(w, cs)
                    for c in cs: v.seen[self.me] |= 1 << c
                    outs.append(v)
            else:
                outs.append(w)
        return outs

    def key(self, h):
        t, me, them = h.trick, self.me, self.them
        s = h.seen[me]
        return (h.round, h.phase, h.leader, h.again, t.lead, t.place, t.answer, t.winner,
                tuple(tuple(sorted(p)) for side in h.lie for p in side), tuple(h.bonus), tuple(h.next),
                tuple(sorted(h.hand[me])), tuple(sorted(c for c in h.hand[them] if s >> c & 1)), len(h.hand[them]),
                tuple(sorted(h.library[me])), tuple(sorted(h.gone)), s & sum(1 << c for c in h.hand[them]))

    def wins(self, h):
        """me wins for sure from h (h is me's knowledge; hidden cats are any)."""
        if h.phase == E.OVER:
            return E.score(h, self.me) > E.score(h, self.them)
        k = self.key(h)
        if k in self.memo: return self.memo[k]
        side = E.to_move(h)
        if side == self.me:
            r = any(self.move_wins(h, m) for m in E.legal(h))
        elif h.phase in (E.LEAD, E.ANSWER):
            r = self.they_play(h)
        else:
            r = all(all(self.wins(w) for w in self.after(h, m)) for m in E.legal(h))
        self.memo[k] = r
        return r

    def can_play(self, h):
        s = h.seen[self.me]
        known = [c for c in h.hand[self.them] if s >> c & 1]
        hid = self.hidden(h)
        return known + (sorted(hid + h.library[self.them]) if hid else [])

    def they_play(self, h):
        s = h.seen[self.me]
        if h.phase == E.ANSWER:
            for c in self.can_play(h):
                w = h if s >> c & 1 else self.with_card(h, c)
                if not all(self.wins(v) for v in self.after(w, 4 * c)): return False
            return True
        blankets = {}
        for c in self.can_play(h):
            w = h if s >> c & 1 else self.with_card(h, c)
            for p in (0, 1, 2):
                v = self.after(w, 4 * c + p)[0]
                if E.unseen(h, c) and not s >> c & 1:
                    blankets.setdefault(3 if h.cats[c].power.hides_place else p, []).append(v)
                elif not self.wins(v): return False
        return all(self.blanket_wins(vs) for vs in blankets.values())

    def blanket_wins(self, vs):
        return any(self.answer_wins(vs, m) for m in E.legal(vs[0]))

    def answer_wins(self, vs, m):
        return all(all(self.wins(w) for w in self.after(v, m)) for v in vs)

    def under(self, h):
        """The positions me cannot tell apart while a blanket lies on the floor (else just h)."""
        t = h.trick
        if not (h.phase == E.ANSWER and h.leader == self.them and E.unseen(h, t.lead) and not h.seen[self.me] >> t.lead & 1):
            return [h]
        out = []
        for c, place in E.covers(h, self.me):
            w = h.copy()
            if c != t.lead:
                pool_in_hand = c in w.hand[self.them]
                (w.hand[self.them] if pool_in_hand else w.library[self.them]).remove(c)
                (w.hand[self.them] if pool_in_hand else w.library[self.them]).append(t.lead)
            w.trick.lead, w.trick.place = c, place
            out.append(w)
        return out

    def move_wins(self, h, m):
        return all(self.wins(w) for w in self.after(h, m))

    def moves(self, h):
        """The moves of me (to move in h) that keep a sure win."""
        vs = self.under(h)
        return [m for m in E.legal(h) if self.answer_wins(vs, m)]


# ---- dead
def _saves(h, me):
    """All open: can me still come out of it without losing?"""
    if h.phase == E.OVER: return E.score(h, me) >= E.score(h, 1 - me)
    mine = E.to_move(h) == me
    for m in E.legal(h):
        w = h.copy(); E.play(w, m)
        if _saves(w, me) == mine: return mine
    return not mine

def deals(h, me):
    s = Sure(me)
    for v in s.under(h):
        hid = s.hidden(v)
        pool = sorted(hid + v.library[1 - me])
        for cs in combinations(pool, len(hid)):
            w = s.holding(v, cs)
            friends = any(w.cats[c].power.brings is not None for c in (*w.hand[0], *w.hand[1], *(x for x in (w.trick.lead, w.trick.answer) if x is not None)))
            n = max(len(w.library[0]), len(w.library[1])) if friends else 1
            for k in range(max(1, n)):
                x = w.copy()
                for q in (0, 1):
                    L = x.library[q]
                    if L: x.library[q] = L[k % len(L):] + L[:k % len(L)]
                yield x

def alive_moves(h, me):
    """The moves after which some deal still lets me come out without losing."""
    left, alive = set(E.legal(h)), set()
    for w in deals(h, me):
        for m in list(left):
            v = w.copy(); E.play(v, m)
            if _saves(v, me): alive.add(m); left.discard(m)
        if not left: break
    return [m for m in E.legal(h) if m in alive]
