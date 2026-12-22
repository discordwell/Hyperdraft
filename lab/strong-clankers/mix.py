"""A against B with all pairs of decks, both seats.   mix.py A B PROCS SECONDS SEED   (specs as in cn.py)"""
import sys, os, time, random, collections; sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from src.engine import clankers_core as C
from cn import mk, pct
D = list(C.decks()); A, Bb = sys.argv[1], sys.argv[2]; base = int(sys.argv[5])
def one(k):
    m = k // 2; mine = k % 2; a, b = D[m % 4], D[m // 4 % 4]  # a is A's deck
    s = C.new_game(base + m, *((a, b) if mine == 0 else (b, a))); s.log = None
    bots = [mk(A if i == mine else Bb, i, random.Random(m * 2 + i)) for i in (0, 1)]
    while (w := C.to_move(s)) is not None: C.do(s, bots[w[0]].move(s))
    return a, b, .5 if s.winner is None else float(s.winner == mine)
if __name__ == '__main__':
    t0 = time.time(); tot = [0, 0]; by = collections.defaultdict(lambda: [0, 0])
    with Pool(int(sys.argv[3])) as pool:
        for a, b, w in pool.imap_unordered(one, range(10 ** 7), chunksize=4):
            for x in (tot, by[a], by[f'{a[:2]}-{b[:2]}']): x[0] += w; x[1] += 1
            if time.time() - t0 > float(sys.argv[4]): pool.terminate(); break
    print(A, 'v', Bb, pct(*tot), '|', '; '.join(f'{k} {pct(*v)}' for k, v in sorted(by.items()) if '-' not in k)); print('  A as', '; '.join(f'{k} {100*v[0]/v[1]:.0f}/{v[1]}' for k, v in sorted(by.items()) if '-' in k))
