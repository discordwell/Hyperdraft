"""What play-outs of several kinds say at the start of each turn of Hard against itself (recorded matches), against who won.   ccal.py FILE FROM TO PROCS DEALS
Run in a compiled copy."""
import sys, os, time, json, random, math, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden, parse
from src.engine import clankers_core as C
R1 = B.Level(beam=1, depth=6, ends=1, attacks=1, after=1, reply=True)
R2 = B.Level(beam=1, depth=6, ends=2, attacks=2, after=1, reply=True)
V = [('judge', None, 0), ('q4', B.QUICKEST, 4), ('q2', B.QUICKEST, 2), ('q3', B.QUICKEST, 3), ('r1.2', R1, 2), ('k1', B.QUICKER, 1), ('k2', B.QUICKER, 2), ('k3', B.QUICKER, 3), ('k4', B.QUICKER, 4)]
BASE = 1; MANY = int(sys.argv[6])
from pos import up
def run(a):
    r, n = a; rows = []; rng = random.Random(r['k'])
    for t in r['turns']:
        s = up(t['start'])
        if len(s.seats[0].floor) + len(s.seats[1].floor) < MANY: continue
        me = s.active; got = [0.0] * len(V); spent = [0.0] * len(V)
        for _ in range(n):
            w = C.clone(s); deal_hidden(w, me, rng); seed = rng.random()
            for i, (_, lv, ahead) in enumerate(V):
                u = C.clone(w); t0 = time.process_time(); got[i] += B.chance(B.JUDGE.worth(u, me)) if lv is None else B.play_on(u, me, random.Random(seed), s.turn + ahead, lv); spent[i] += time.process_time() - t0
        rows.append((s.turn, r['decks'][me], r['decks'][1-me], [x / n for x in spent], [g / n for g in got], .5 if r['winner'] is None else float(r['winner'] == me)))
    return rows

if __name__ == '__main__':
    lo, hi, k, n = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    R = [json.loads(l) for i, l in enumerate(open(sys.argv[1])) if lo <= i < hi]; rows = []
    with Pool(k) as pool:
        for x in pool.imap_unordered(run, [(r, n) for r in R]): rows += x
    print(len(R), 'matches', len(rows), 'positions'); open('/tmp/sc-ccal.json', 'w').write(json.dumps(rows))
    for i, (name, _, _) in enumerate(V):
        sq = sum((g[i] - y) ** 2 for *_, g, y in rows) / len(rows); d = [(g[i] - y) ** 2 - (g[BASE] - y) ** 2 for *_, g, y in rows]
        m = sum(d) / len(d); sd = (sum((x - m) ** 2 for x in d) / len(d)) ** .5 / len(d) ** .5
        acc = collections.defaultdict(lambda: [0, 0.0, 0.0])
        for *_, g, y in rows: a = acc[min(4, int(g[i] * 5))]; a[0] += 1; a[1] += g[i]; a[2] += y
        print(f'{name:6} {1000*sum(r[3][i] for r in rows)/len(rows):.1f} ms square {sq:.4f}  against {V[BASE][0]} {m:+.4f} (+-{2*sd:.4f}) ', ' | '.join(f'said {100*a[1]/a[0]:.0f} was {100*a[2]/a[0]:.0f} (n {a[0]})' for _, a in sorted(acc.items())))
