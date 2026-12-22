"""calib.py LEVEL N K [max=S] [off=N] [judge=FILE]   what the judge says at the end of each turn against who won: per pairing (the mover first)
mean chance told, share won, and the line a*v+b that would tell the truth. Raw rows to /tmp/hsb/calib-*.json when raw=NAME."""
import sys, os, random, math, json, time, collections
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, judge
from pathlib import Path
C = sorted(decks.CLASSES)
arg = lambda k, d=None: next((x[len(k) + 1:] for x in sys.argv if x.startswith(k + '=')), d)
J = Judge.load(Path(arg('judge'))) if arg('judge') else None
import mods as M
def job(x):
    a, b, seed, lv = x; j = J or judge(); M.reset()
    for m in (arg('mod') or '').split(','): m and M.MODS[m][1]()
    g = new_game((decks.deck(a), decks.deck(b)), seed); bots = [B.Bot(i, lv, random.Random(seed * 7 + i), J) for i in (0, 1)]; rows = []
    while not g.over and g.turn < 120:
        i = g.seat; mv = bots[i].move(g)
        if g.phase == 'main' and mv.kind == 'end': rows.append((g.sides[i].cls, g.sides[1 - i].cls, g.turn, round(j.value(g, i), 3), i))
        g.do(mv)
    return [(a, b, t, v, int(g.winner == i)) for a, b, t, v, i in rows]
def fit(V):
    """a, b of won ~ a*v+b, by Newton."""
    a, b = .5, 0.0
    for _ in range(30):
        g0 = g1 = h00 = h01 = h11 = 0.0
        for v, w in V:
            z = max(-30, min(30, a * v + b)); p = 1 / (1 + math.exp(-z)); q = p * (1 - p) + 1e-9
            g0 += (w - p) * v; g1 += w - p; h00 += q * v * v; h01 += q * v; h11 += q
        g0 -= .5 * (a - .5); h00 += .5; g1 -= .2 * b; h11 += .2
        d = h00 * h11 - h01 * h01; da, db = (g0 * h11 - g1 * h01) / d, (g1 * h00 - g0 * h01) / d; a += da; b += db
        if abs(da) + abs(db) < 1e-6: break
    return a, b
if __name__ == '__main__':
    lv, n, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); off = int(arg('off', 0)); t0 = time.time(); R = []
    jobs = [(x, y, (s + off) * 1000 + i, lv) for s in range(n) for i, (a, b) in enumerate((a, b) for i, a in enumerate(C) for b in C[i + 1:]) for x, y in ((a, b), (b, a))]
    m = 0
    with Pool(k) as p:
        for r in p.imap_unordered(job, jobs):
            R += r; m += 1
            if time.time() - t0 > float(arg('max', 300)): break
        p.terminate()
    if arg('raw'): print('ROWS', json.dumps(R))
    print(m, 'matches', len(R), 'rows'); sg = lambda v: 1 / (1 + math.exp(-max(-30, min(30, v))))
    print('all: a, b =', *(round(x, 3) for x in fit([(v, w) for *_, v, w in R])))
    for q in range(10):
        z = [(sg(v), w) for *_, v, w in R if q / 10 <= sg(v) < (q + 1) / 10 + (q == 9)]
        if z: print(f'told {100*sum(x for x, _ in z)/len(z):.0f}: won {100*sum(w for _, w in z)/len(z):.0f} ({len(z)})', end='  ')
    print('\nper pairing, mover first: told / won / a b')
    for a in C:
        out = f'{a:8}'
        for b in C:
            z = [(v, w) for x, y, t, v, w in R if (x, y) == (a, b)]
            out += f'  {100*sum(sg(v) for v, _ in z)/len(z):3.0f}/{100*sum(w for _, w in z)/len(z):3.0f}' if z else '     .  '
        print(out)
