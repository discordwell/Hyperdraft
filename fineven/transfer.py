"""Does what the fast cloud says hold for Hard?  The fit without the evening's trials on Hard, asked for every trial's pairings; and the plain table's answer."""
import sys, os, json, math
from collections import defaultdict
E = os.path.expanduser('$LEAD/reports/even'); sys.path.insert(0, E); sys.argv = ['fit.py', E + '/finance.py', 'x']
import numpy as np, cloud, fit as X
G = cloud.game(E + '/finance.py'); rd = lambda *f: [r for p in f for r in map(json.loads, open(f'/tmp/fineven/out/{p}.jsonl')) if 'err' not in r and r['w'] in (0, 1)]
old = rd('oldrows'); H = 'hard:tries=60'; plain = [r for r in old if not (r['da'] or r['db'] or r['num'])]; tried = [r for r in old if (r['da'] or r['db'] or r['num'])]
new = rd(*(sys.argv[3:] or ['plainfast', 'cl1', 'cm1'])); reg = rd('rg1', 'plainreg'); like = X.Fit(G, reg, 'regular')
fits = {'plain table': X.Fit(G, plain, H, plain=True), 'fast': X.Fit(G, plain + new, H), 'fast + Regular': X.Fit(G, plain + new, H, like=like), 'Regular only': X.Fit(G, plain, H, (.02, .02), like=type('L', (), dict(t=like.t * .65, at=like.at)))}
known = {k for k in fits['fast'].names}; use = [r for r in tried if all(('all', d, c) in known for d, x in ((r['a'], r['da']), (r['b'], r['db'])) for c in x)]
print(len(tried), 'tried on Hard,', len(use), 'with changes the cloud knows')
base = fits['plain table'].loss(use)
for n, f in fits.items():
    d = base - f.loss(use); print(f'{n:16} better than the plain table by {1000 * d.mean():.1f} +-{1960 * d.std() / len(d) ** .5:.1f}')
cell = defaultdict(lambda: [0, 0]); order = list(G.DECKS)
for r in use:
    a, b, w = r['a'], r['b'], r['w'] == 0; da, db = r['da'], r['db']
    if order.index(a) > order.index(b): a, b, da, db, w = b, a, db, da, not w
    k = a, b, json.dumps(da), json.dumps(db), json.dumps(r['num']); cell[k][0] += w; cell[k][1] += 1
for k, (w, n) in sorted(cell.items(), key=lambda x: -x[1][1])[:16]:
    g = {k[0]: json.loads(k[2]), k[1]: json.loads(k[3])}; i = [(a, b) for i, a in enumerate(order) for b in order[i + 1:]].index(k[:2])
    print(f'{k[0]:12} {k[1]:12} played {w / n:.2f} of {n:3} | served {fits["plain table"].table(fits["plain table"].t[None], dict(decks={}, numbers={}))[1][0][i]:.2f} | foretold {fits["fast + Regular"].table(fits["fast + Regular"].t[None], dict(decks=g, numbers=json.loads(k[4])))[1][0][i]:.2f}')
