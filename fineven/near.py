"""near.py ROWS(names,comma) PICK: what one more change beside the pick would do"""
import sys, os, json
E = os.path.expanduser('$LEAD/reports/even'); sys.path.insert(0, E); names, start = sys.argv[1].split(','), json.load(open(sys.argv[2])); sys.argv = ['fit.py', E + '/finance.py', 'x']
import numpy as np, cloud, fit as X
G = cloud.game(E + '/finance.py'); D = list(G.DECKS); rows = [r for p in names for r in map(json.loads, open(f'/tmp/fineven/out/{p}.jsonl')) if 'err' not in r and r['w'] in (0, 1)]
like = X.Fit(G, [r for r in rows if r['level'] == 'regular'], 'regular'); f = X.Fit(G, [r for r in rows if r['level'] != 'regular'], 'hard:tries=60', like=like); T = f.draws(400)
def sc(pick): P, p = f.table(T, pick); o = abs(p - .5); m = abs(p.mean(0) - .5); return o.max(1).mean() + .3 * o.mean(), m.max(), p.mean(0)
b, w, p0 = sc(start); print('pick', round(b, 4), round(w, 3)); out = []
for d in D:
    R = X.reach(G, d)
    for x in R:
        for y in R:
            for n in (1, 2):
                q = dict(start['decks'].get(d, {}))
                if x == y or q.get(x, 0) - n < R[x][0] or q.get(y, 0) + n > R[y][1]: continue
                q[x] = q.get(x, 0) - n; q[y] = q.get(y, 0) + n; q = {c: k for c, k in q.items() if k}; s = sc(dict(decks={**start['decks'], d: q}, numbers=start['numbers'])); out.append((s[0] - b, s[1], f'{d}: {n} {y} for {x}', s[2]))
for k, (c, v, *more) in G.NUMBERS.items():
    for m in more:
        s = sc(dict(decks=start['decks'], numbers={**start['numbers'], k: m})); out.append((s[0] - b, s[1], f'{k} {m}', s[2]))
print(' ' * 60 + ' '.join(a.split()[-1][:2] + b.split()[-1][:2] for i, a in enumerate(D) for b in D[i + 1:])); print(' ' * 61 + '   '.join(f'{100 * v:2.0f}' for v in p0))
for x in sorted(out, key=lambda x: x[0])[:22]: print(f'{x[0]:+.4f} worst {100 * x[1]:.1f}  {x[2]:40}' + '   '.join(f'{100 * v:2.0f}' for v in x[3]))
