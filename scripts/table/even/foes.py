"""foes.py DECK ROWS..: rows of cloud.py: what one more copy of a card is worth to DECK (points of wins of 100, against the mean of the cards that move), over all and by the other deck."""
import json, sys
import numpy as np
deck, files = sys.argv[1], sys.argv[2:]; rows = [r for f in files for r in map(json.loads, open(f)) if 'err' not in r and r['w'] in (0, 1) and deck in (r['a'], r['b'])]
side = lambda r: 0 if r['a'] == deck else 1
names = sorted({c for r in rows for c in r['db' if side(r) else 'da']}); foes = sorted({r['ab'[1 - side(r)]] for r in rows})
def fit(R):
    X = np.array([[float(r['db' if side(r) else 'da'].get(c, 0)) for c in names] + [float(r['ab'[1 - side(r)]] == f) for f in foes] + [.5 if r['first'] == side(r) else -.5] for r in R]); Y = np.array([float(r['w'] == side(r)) for r in R]); n = len(names)
    A = np.linalg.inv(X.T @ X + np.diag([5.] * n + [1e-3] * (len(foes) + 1))); b = A @ X.T @ Y; s = ((Y - X @ b) ** 2).mean(); K = np.eye(len(A)); K[:n, :n] -= 1 / n; b = K @ b; A = K @ A @ K.T; return 100 * b[:n], 196 * np.sqrt(np.diag(A)[:n] * s)
T = {'all': fit(rows), **{f: fit([r for r in rows if r['ab'[1 - side(r)]] == f]) for f in foes}}
print(len(rows), 'matches of', deck); print(f"{'':16}" + ''.join(f'{x[:12]:>14}' for x in T))
for i in sorted(range(len(names)), key=lambda i: -T['all'][0][i]): print(f'{names[i]:16}' + ''.join(f'{b[i]:+8.1f} ±{m[i]:3.1f} ' for b, m in T.values()))
