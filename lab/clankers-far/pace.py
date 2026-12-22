"""LAB=n23 python pace.py EVERY PROCS SPEC...   the first move of every EVERY-th held-out turn by each level, in turn on the same position: its time"""
import base, sys, json, time, random, multiprocessing as mp
from base import *
from duel import lv
SP = sys.argv[3:]
def one(u):
    out = {}
    order = SP[:]; random.Random(u['k'] * 40 + u['turn']).shuffle(order)
    for x in order:
        s = up(u['start']); b = B.make(lv(x))(C.SEATS[u['seat']], random.Random(u['k'] * 40 + u['turn'])); b.clock = Patience('hard'); b.clock.begin()
        t = time.perf_counter(); m = b.move(s); out[x] = (time.perf_counter() - t, ' '.join(m))
    return out
if __name__ == '__main__':
    U = [u for l in open('~/lab/clankers-far/g_held.jsonl') for u in json.loads(l)['turns']][::int(sys.argv[1])]
    t0 = time.time()
    with mp.Pool(int(sys.argv[2]), maxtasksperchild=50) as pool: A = [r for r in pool.imap_unordered(one, U)]
    print(len(A), 'turns', round(time.time() - t0), 's')
    for x in SP:
        v = sorted(r[x][0] for r in A); n = len(v)
        print(f"{x:34} mean {sum(v) / n:.3f} p50 {v[n // 2]:.3f} p90 {v[n * 9 // 10]:.3f} p95 {v[n * 95 // 100]:.3f} p99 {v[n * 99 // 100]:.3f} max {v[-1]:.3f}")
