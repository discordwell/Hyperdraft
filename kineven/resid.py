"""resid.py ROWS..: how even could the pairings be if only each deck's strength against everybody were changed?"""
import json, sys, numpy as np, itertools
D = ['storm', 'orchard', 'fen', 'thieves', 'tent', 'dawn']; rs = [r for p in sys.argv[1:] for r in map(json.loads, open(p)) if r.get('w') in (0, 1)]
W = np.full((6, 6), 1.)                 # one match each way beforehand
for r in rs: a, b = D.index(r['a']), D.index(r['b']); W[(a, b) if r['w'] == 0 else (b, a)] += 1
L = np.log(W / W.T); np.fill_diagonal(L, 0); s = L.mean(1); R = L - s[:, None] + s[None]
print('strength (points):', {d: round(25 * x * 6 / 5 * 5 / 6, 1) for d, x in zip(D, s)})
print('what is left once the strengths are even (share of the row deck)'); P = 100 / (1 + np.exp(-R))
print(' ' * 9 + ' '.join(f'{d[:7]:>7}' for d in D))
for i, d in enumerate(D): print(f'{d:9}' + ' '.join(f'{x:7.0f}' if i != j else '      -' for j, x in enumerate(P[i])))
