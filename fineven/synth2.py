import sys, os, json, random, math
from collections import defaultdict
E = os.path.expanduser('$LEAD/reports/even'); sys.path.insert(0, E); sys.argv = ['fit.py', E + '/finance.py', 'x']
import numpy as np, cloud, fit as X
G = cloud.game(E + '/finance.py'); D = list(G.DECKS); S0 = int(os.environ.get('SEED', 4)); rng = random.Random(S0); N = int(os.environ.get('N', 8000))
base = {(a, b): p for (a, b), p in zip([(a, b) for i, a in enumerate(D) for b in D[i + 1:]], [.34, .61, .60, .46, .43, .40, .34, .45, .58, .34, .27, .57, .43, .44, .55])}
W = defaultdict(lambda: rng.gauss(0, .12)); V = defaultdict(lambda: rng.gauss(0, .08))
def z(a, b, da, db, num, first=None):
    s = 0
    for k, v in X.features(G, a, b, da, db, num, first).items():
        s += v * (math.log(base[k[1:]] / (1 - base[k[1:]])) if k[0] == 'pair' else .05 if k[0] == 'first' else W[k] if k[0] == 'all' else V[k])
    return s
class O: hold = ''; swaps = os.environ.get('SWAPS', '0:1,2:2,4:3,6:2'); seed = 1; plain = False; flip = .33; level = 'm'
rows = []
for j in cloud.jobs(G, O, cloud.pairs(G), dict(decks={}, numbers={})):
    j['w'] = int(rng.random() > 1 / (1 + math.exp(-z(j['a'], j['b'], j['da'], j['db'], j['num'], j['first'])))); rows.append(j)
    if len(rows) >= N: break

f = X.Fit(G, rows, 'm'); T = f.draws(300); m = f.t[None]
o = np.array([math.log(base[k[1:]] / (1 - base[k[1:]])) if k[0] == 'pair' else .05 if k[0] == 'first' else W[k] if k[0] == 'all' else V[k] for k in f.names])[None]
out = []
for name, t in (('draws', T), ('mean', m), ('half', m + .5 * (T - m)), ('truth', o)):
    for price in (.001, .004):
        s, pick = min((X.search(f, t, price, 4, dict(decks={}, numbers={}), set(), k) for k in range(2)), key=lambda x: x[0]); q = abs(f.table(o, pick)[1][0] - .5); out.append(f'{name} {price}: {X.size(pick)} worst {50 + 100 * q.max():.0f} beyond60 {(q > .1).sum()} mean {100 * q.mean():.1f}')
print(S0, N, f.sd, ' | '.join(out), flush=True)
