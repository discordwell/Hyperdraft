"""Clankers: A against B, the same deck on both sides, every deal from both seats.   cn.py A B DEALS PROCS [SEED] [SECONDS]
A, B: a level with settings, hard:tries=240,ahead=4,sees=1   (sees: cheats, everything hidden is known). Run in a compiled copy."""
import sys, os, time, random, math, collections, dataclasses; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden, parse
from src.engine import clankers_core as C
NAMES = sorted(C.decks())
R1 = B.Level(beam=1, depth=6, ends=1, attacks=1, after=1, reply=True)
R2 = B.Level(beam=1, depth=6, ends=2, attacks=2, after=1, reply=True)
LV = dict(q=B.QUICKEST, r1=R1, r2=R2, k=B.QUICKER, Q=B.QUICK)
class Think:
    """What `think` does with so many seconds of one core: the lines, each played on in the same deals, the worse half out each round; its first line is played."""
    def __init__(self, seat, rng, lv='q', ahead=4, lines=6, sec=3.0, trust=0.0, base='HARD'):
        self.me, self.rng, self.lv, self.ahead, self.lines, self.sec, self.trust = seat, rng, LV[lv], int(ahead), int(lines), float(sec), float(trust)
        self.bot = B.Bot(C.SEATS[seat], getattr(B, base), rng); self.plan = []; self.key = None; self.n = [0, 0]
    def move(self, s):
        legal = C.moves(s)
        if len(legal) == 1: self.plan = []; return legal[0]
        if self.key != (s.turn, s.seen[self.me]): self.plan = []
        self.key = (s.turn, s.seen[self.me])
        while self.plan:
            m = parse(self.plan.pop(0))
            if m in legal: return m
            self.plan = []
        t0 = time.process_time(); w = C.clone(s); deal_hidden(w, self.me, self.rng); lines = self.bot.lines(w, self.lines)
        self.plan = list(self.weigh(s, lines, t0 + self.sec) if len(lines) > 1 else lines[0]); m = parse(self.plan.pop(0))
        return m if m in legal else legal[-1]
    def weigh(self, s, lines, until):
        alive = [[l, self.trust * (0.5 + 0.02 * (len(lines) - i)), self.trust, i] for i, l in enumerate(lines)]; rounds = max(1, (len(alive) - 1).bit_length()); began = time.process_time(); foe = C.SEATS[1 - self.me]
        for r in range(1, rounds + 1):
            ends = began + (until - began) * r / rounds; n = 0
            while time.process_time() < ends or n < 2:
                deal = C.clone(s); deal_hidden(deal, self.me, self.rng); seed = self.rng.randrange(1 << 30); n += 1
                for x in alive:
                    w = C.clone(deal); self.bot._play(w, x[0]); x[1] += B.play_on(w, self.me, random.Random(seed), s.turn + self.ahead, self.lv); x[2] += 1; self.n[0] += 1
            alive.sort(key=lambda x: -x[1] / x[2]); alive = alive[:(len(alive) + 1) // 2]
            if len(alive) == 1: break
        self.n[1] += 1
        return alive[0][0]
def mk(spec, seat, rng):
    name, _, more = spec.partition(':'); kw = dict(x.split('=') for x in more.split(',') if x)
    if name == 'think': return Think(seat, rng, **kw)
    sees = bool(int(kw.pop('sees', '0')))
    base = getattr(B, name.upper())
    return B.Bot(C.SEATS[seat], dataclasses.replace(base, **{k: type(getattr(base, k))(float(v)) for k, v in kw.items()}), rng, sees=sees)
def match(x):
    i, deck, seed, la, lb, mine = x; s = C.new_game(seed, deck, deck); s.log = None
    bots = [mk(p, j, random.Random(seed * 2 + j)) for j, p in enumerate((la, lb))]; t = [0.0, 0.0]
    while (who := C.to_move(s)) is not None:
        w = who[0]; t0 = time.process_time(); m = bots[w].move(s); t[w] += time.process_time() - t0; C.do(s, m)
    return x, (.5 if s.winner is None else float(s.winner == mine)), s.turn, t
def pct(w, n): p = w / n; return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05, p*(1-p))/n):.0f})'
if __name__ == '__main__':
    la, lb, n, k = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); base = int(sys.argv[5]) if len(sys.argv) > 5 else 40000; lim = float(sys.argv[6]) if len(sys.argv) > 6 else 1400
    jobs = [j for s in range(n) for j in ((2*s, NAMES[s % len(NAMES)], base+s, la, lb, 0), (2*s+1, NAMES[s % len(NAMES)], base+s, lb, la, 1))]
    won = [0, 0]; by = collections.defaultdict(lambda: [0, 0]); t0 = time.time(); cpu = [0, 0]; tn = 0
    with Pool(k) as pool:
        for x, r, turn, t in pool.imap_unordered(match, jobs):
            me = x[5]; won[0] += r; won[1] += 1; by[x[1]][0] += r; by[x[1]][1] += 1; tn += turn
            for j in (0, 1): cpu[j] += t[me ^ j]
            late = time.time() - t0 > lim
            if won[1] % 40 == 0 or won[1] == len(jobs) or late: print(la, 'v', lb, pct(*won), f'{time.time()-t0:.0f} s, {tn/won[1]:.0f} turns; cpu a turn {2*cpu[0]/tn:.2f} v {2*cpu[1]/tn:.2f} s |', '; '.join(f'{d} {100*a/m:.0f}/{m}' for d, (a, m) in sorted(by.items())), flush=True)
            if late: pool.terminate(); break
