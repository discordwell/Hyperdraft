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

def play(n, seed, centre, swaps, flip, plain=False):
    out = []; o = type('O', (), dict(hold='', swaps=swaps, seed=seed, plain=plain, flip=flip, level='m'))
    for j in cloud.jobs(G, o, cloud.pairs(G), centre):
        j['w'] = int(rng.random() > 1 / (1 + math.exp(-z(j['a'], j['b'], j['da'], j['db'], j['num'], j['first'])))); out.append(j)
        if len(out) >= n: return out
def true(pick):
    t = [abs(1 / (1 + math.exp(-z(a, b, pick['decks'].get(a, {}), pick['decks'].get(b, {}), pick['numbers']))) - .5) * 100 for a, b in base]; return f'{X.size(pick)} worst {50 + max(t):.0f} beyond60 {sum(x > 10 for x in t)} mean {sum(t) / 15:.1f}'
none = dict(decks={}, numbers={}); price = float(os.environ.get('PRICE', .001)); mode = os.environ.get('MODE', 'draws')
rows = play(1700, 900000, none, '0:1', 0, True) + play(N, 1, none, '0:1,2:2,4:3,6:2', .33); pick = none; say = ['base ' + true(none)]
for stage in range(int(os.environ.get('STAGES', 4))):
    f = X.Fit(G, rows, 'm'); T = f.draws(300) if mode == 'draws' else f.t[None] if mode == 'mean' else f.t[None] + .5 * (f.draws(300) - f.t[None])
    s, pick = min((X.search(f, T, price, 4, st, set(), k) for k, st in enumerate((none, pick))), key=lambda x: x[0]); say.append(true(pick))
    rows += play(int(os.environ.get('N2', 1500)), 100000 * (stage + 1), pick, '0:3,2:2,4:1', .12)
print(S0, mode, price, ' | '.join(say), flush=True)
