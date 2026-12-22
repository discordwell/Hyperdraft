import sys, os, json, random, math
from collections import defaultdict
E = os.path.expanduser('$LEAD/reports/even'); sys.path.insert(0, E); sys.argv = ['fit.py', E + '/finance.py', 'x']
import numpy as np, cloud, fit as X
G = cloud.game(E + '/finance.py'); D = list(G.DECKS); rng = random.Random(4); N = int(os.environ.get('N', 8000))
base = {(a, b): p for (a, b), p in zip([(a, b) for i, a in enumerate(D) for b in D[i + 1:]], [.34, .61, .60, .46, .43, .40, .34, .45, .58, .34, .27, .57, .43, .44, .55])}
W = defaultdict(lambda: rng.gauss(0, .15)); V = defaultdict(lambda: rng.gauss(0, .1))
def z(a, b, da, db, num, first=None):
    s = 0
    for k, v in X.features(G, a, b, da, db, num, first).items():
        s += v * (math.log(base[k[1:]] / (1 - base[k[1:]])) if k[0] == 'pair' else .05 if k[0] == 'first' else W[k] if k[0] == 'all' else V[k])
    return s
class O: hold = ''; swaps = '1,2,3,2,1'; seed = 1; plain = False; flip = .33; level = 'm'
rows = []
for j in cloud.jobs(G, O, cloud.pairs(G), dict(decks={}, numbers={})):
    j['w'] = int(rng.random() > 1 / (1 + math.exp(-z(j['a'], j['b'], j['da'], j['db'], j['num'], j['first'])))); rows.append(j)
    if len(rows) >= N: break
f = X.Fit(G, rows, 'm'); print('sd found', f.sd); T = f.draws(400)
ks = [k for k in f.names if k[0] == 'all']; print('likeness of worths, all', np.corrcoef([W[k] for k in ks], [f.t[f.at[k]] for k in ks])[0, 1])
for price in (.001, .003, .006, .012):
    s, pick = min((X.search(f, T, price, 4, dict(decks={}, numbers={}), set(), k) for k in range(2)), key=lambda x: x[0]); P, p = f.table(T, pick)
    true = [1 / (1 + math.exp(-z(a, b, pick['decks'].get(a, {}), pick['decks'].get(b, {}), pick['numbers']))) for a, b in P]
    print(price, X.size(pick), 'foretold', ' '.join(f'{x * 100:.0f}' for x in p.mean(0)), '| true', ' '.join(f'{x * 100:.0f}' for x in true), '| worst true', f'{max(abs(x - .5) for x in true) * 100 + 50:.0f}')
# is there anything better one step away?
def sc(pick, price=.001):
    P, p = f.table(T, pick); off = abs(p - .5); return off.max(1).mean() + .3 * off.mean() + price * X.size(pick)
for steps in (9000, 40000):
    s, pick = X.search(f, T, .001, 4, dict(decks={}, numbers={}), set(), 5, steps); print(steps, s, sc(pick), X.words(G, pick))
b = sc(pick)
for d in D:
    R = X.reach(G, d)
    for x in R:
        for y in R:
            q = dict(pick['decks'].get(d, {}))
            if x == y or q.get(x, 0) - 1 < R[x][0] or q.get(y, 0) + 1 > R[y][1]: continue
            q[x] = q.get(x, 0) - 1; q[y] = q.get(y, 0) + 1; q = {c: n for c, n in q.items() if n}; s = sc(dict(decks={**pick['decks'], d: q}, numbers=pick['numbers']))
            if s < b - .002: print(d, x, y, s - b)
