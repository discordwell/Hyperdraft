"""Clankers: A against B, the same deck on both sides, every deal from both seats.   cn.py A B DEALS PROCS [SEED] [SECONDS]
A, B: a level with settings, hard:tries=240,ahead=4,sees=1   (sees: cheats, everything hidden is known). Run in a compiled copy."""
import sys, os, time, random, math, collections, dataclasses; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.engine import clankers_core as C
NAMES = sorted(C.decks())
def mk(spec, seat, rng):
    name, _, more = spec.partition(':'); kw = dict(x.split('=') for x in more.split(',') if x); sees = bool(int(kw.pop('sees', '0')))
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
