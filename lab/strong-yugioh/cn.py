"""Yu-Gi-Oh!: A against B, the same deck on both sides, every deal from both seats.   cn.py A B DEALS PROCS [SEED] [SECONDS] [mixed]
A, B: a mind with settings, hard:tries=240,ahead=4,see=1  (see: cheats, everything hidden is known). Run in a compiled copy."""
import sys, os, time, random, math, collections, dataclasses; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, sense, win
try: from src.ai.yugioh import guide as G
except ImportError: G = None
from src.ai.yugioh.port import PORT, HAND, SEATS, DuelGame, new_game, move_id
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS)
class Think:
    """What `think` does with so many seconds of one core: the lines, each played on in the same deals, the worse half out each round; its first line is played up to
    what it turns up or what they answer."""
    def __init__(self, seat, rng, sec=.5, ahead=3, count=8, old=0, share=.33, sampled=120, firsts=4, step=40, grow=1, sure=1, lost=0, tiny=0, look=2, names=0, plain=0):
        self.me, self.rng, self.sec, self.ahead, self.count, self.old, self.share = seat, rng, float(sec), int(ahead), int(count), int(old), float(share)
        self.kw = dict(sampled=int(sampled), firsts=int(firsts), step=int(step), grow=bool(int(grow))); self.sure = int(sure); self.lost = int(lost); self.tiny = int(tiny); self.look = int(look); self.names = float(names); self.plain = bool(int(plain)); self.plan = []; self.n = [0, 0, 0]; self.at = None
    def __call__(self, d):
        me, legal = self.me, Y.moves(d, every=True)
        if self.at != (d.turn, d.active): self.plan = []
        self.at = (d.turn, d.active)
        if self.plan:
            m = self.plan.pop(0)
            if m in legal: return m
            self.plan = []
        t0 = time.process_time(); end = t0 + self.sec; late = lambda: time.process_time() >= t0 + self.sec * self.share
        if self.sure and d.active == me:
            line, _ = win.winning(d, 2000)
            if line: return line[0]
        if self.old:
            g = DuelGame(d.copy()); g.duel.log = None; PORT.redeal(g, SEATS[me], self.rng)
            lines = [tuple(self.back(a.id) for a in l) for l in B.best_lines(g, me, self.rng, HAND, late)]
        else: lines = G.turns(d, me, self.rng, self.count, late, **self.kw)
        if self.lost and d.active == me and len(lines) > 1:
            ok = [l for l in lines if win.leaves_out(d, l[0], 500)]; lines = ok or lines
        best = lines[0] if len(lines) == 1 else self.weigh(d, lines, end)
        self.plan = list(best); return self.plan.pop(0)
    @staticmethod
    def back(i):
        a, b, c = i.split(':'); return a, b, tuple(p for p in c.split('+') if p)
    def weigh(self, d, lines, until):
        alive = [[l, 0.0, 0] for l in lines]; rounds = max(1, (len(alive) - 1).bit_length()); began = time.process_time()
        for r in range(1, rounds + 1):
            ends = began + (until - began) * r / rounds; n = 0
            while time.process_time() < ends or n < 2:
                seed = self.rng.getrandbits(60); n += 1
                for x in alive: x[1] += G.fares(d, self.me, x[0], seed, self.ahead, self.tiny, self.look, self.names, self.plain); x[2] += 1; self.n[0] += 1
            alive.sort(key=lambda x: -x[1] / x[2]); alive = alive[:(len(alive) + 1) // 2]
            if len(alive) == 1: break
        self.n[1] += 1; self.n[2] += len(lines)
        return alive[0][0]
    def answered(self, m):
        if m[0] != 'pass': self.plan = []
class Vent:
    def __init__(self, seat, rng, k=4, more=1, r=1, same=0): self.me, self.rng, self.k, self.plan, self.more, self.r = seat, rng, int(k), [], int(more), int(r); self.same = int(same)
    def answered(self, m): pass
    def __call__(self, d):
        if getattr(self, 'at', None) != d.turn: self.plan = []
        self.at = d.turn
        if d.ask.kind != 'main': 
            if self.plan and self.plan[0] in Y.moves(d): return self.plan.pop(0)
            return sense.quick(d, self.rng)
        if self.plan:
            m = self.plan.pop(0)
            if m in Y.moves(d): return m
            self.plan = []
        best, top = (), -1
        w0 = G.dealt(d, self.me, self.rng)
        for _ in range(self.k):
            w = w0.copy() if self.same else G.dealt(d, self.me, self.rng); line = []; turn = w.turn
            while w.over is None and w.turn == turn:
                m = sense.quick(w, self.rng)
                if w.ask.seat == self.me: line.append(m)
                Y.take(w, m)
            v = 0
            for _ in range(self.r):
                x = w.copy() if self.r > 1 else w; x.seed ^= self.rng.getrandbits(60)
                sense.play_out(x, self.rng, turn + 1 + self.more); v += G.judge.chance(x, self.me)
            if v > top: best, top = line, v
        self.plan = list(best); return self.plan.pop(0)
def mk(spec, seat, rng):
    name, _, more = spec.partition(':'); kw = dict(x.split('=') for x in more.split(',') if x)
    if name == 'quick': return lambda d: sense.quick(d, rng)
    if name == 'vent': return Vent(seat, rng, **kw)
    if name == 'think': return Think(seat, rng, **kw)
    base = getattr(B, name.upper())
    m = dataclasses.replace(base, **{k: type(getattr(base, k))(float(v)) for k, v in kw.items()})
    return lambda d: B.think(d, seat, rng, m)
def match(x):
    i, da, db, seed, la, lb, mine = x
    g = new_game(DECKS[da], DECKS[db], seed); d = g.duel; d.log = None
    bots = [mk(p, j, random.Random(seed * 2 + j)) for j, p in enumerate((la, lb))]; t = [0.0, 0.0]; n = 0
    while d.over is None and n < 4000 and d.turn < 150:
        w = d.ask.seat; t0 = time.process_time(); mv = Y.moves(d); m = mv[0] if len(mv) == 1 else bots[w](d); t[w] += time.process_time() - t0; Y.take(d, m); n += 1
        if d.shown and hasattr(bots[w], 'plan'): bots[w].plan = []
        if hasattr(bots[1 - w], 'plan') and len(mv) > 1: bots[1 - w].answered(m)
    return x, [b.n if hasattr(b, 'n') else None for b in bots], (.5 if d.over is None or d.over[0] is None else float(d.over[0] == mine)), d.turn, t
def pct(w, n): p = w / n; return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05, p*(1-p))/n):.0f})'
if __name__ == '__main__':
    la, lb, n, k = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); base = int(sys.argv[5]) if len(sys.argv) > 5 else 40000; lim = float(sys.argv[6]) if len(sys.argv) > 6 else 1400
    jobs = [j for s in range(n) for a in [NAMES[s % len(NAMES)]] for j in ((2*s, a, a, base+s, la, lb, 0), (2*s+1, a, a, base+s, lb, la, 1))]
    won = [0, 0]; by = collections.defaultdict(lambda: [0, 0]); t0 = time.time(); cpu = [0, 0]; tn = 0; N = [0, 0, 0]
    with Pool(k) as pool:
        for x, nn, r, turn, t in pool.imap_unordered(match, jobs):
            me = x[6]; won[0] += r; won[1] += 1; by[x[1]][0] += r; by[x[1]][1] += 1; tn += turn
            for j in (0, 1): cpu[j] += t[me ^ j]
            for v in nn:
                if v: N = [a + b for a, b in zip(N, v)]
            late = time.time() - t0 > lim
            if won[1] % 40 == 0 or won[1] == len(jobs) or late: print(la, 'v', lb, pct(*won), f'{time.time()-t0:.0f} s, {tn/won[1]:.0f} turns; cpu a turn {2*cpu[0]/tn:.2f} v {2*cpu[1]/tn:.2f} s |', f'tries {N[0]/max(1,N[1]):.0f} lines {N[2]/max(1,N[1]):.1f} looks {N[1]/won[1]:.0f} |', '; '.join(f'{d} {100*a/m:.0f}/{m}' for d, (a, m) in sorted(by.items())), flush=True)
            if late: pool.terminate(); break
