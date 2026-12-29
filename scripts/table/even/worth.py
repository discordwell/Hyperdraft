"""worth.py ROWS.jsonl..   (rows of reach.py --swaps) what one more copy of a card, or a changed number, is worth to the deck drawn: its wins; how often it takes 20 or more by its 4th turn;
how often it could win from 24 or more by then; how often it did. In points of 100 with the 95% margin. A linear fit, shrunk a little; the other deck and who begins are taken out."""
import json, sys
import numpy as np
rows = [r for p in sys.argv[1:] for r in map(json.loads, open(p)) if r.get('w') in (0, 1)]; deck = 'Quick Money'
rows = [r for r in rows if deck in (r['a'], r['b'])]
names = sorted({('card', c) for r in rows for c in (r['da'] if r['a'] == deck else r['db'])}) + sorted({('num', f'{k}={v}') for r in rows for k, v in r['num'].items()})
foes = sorted({r['a'] if r['b'] == deck else r['b'] for r in rows}); X, Y = [], []
for r in rows:
    i = 0 if r['a'] == deck else 1; d = r['da'] if i == 0 else r['db']
    x = [float(d.get(n, 0)) if k == 'card' else float(r['num'].get(n.split('=')[0]) == int(n.split('=')[1])) for k, n in names]
    X.append(x + [float((r['b'] if i == 0 else r['a']) == f) for f in foes] + [.5 if r['first'] == i else -.5])
    took = [(t, had, left) for s, t, had, left in r['took'] if s == i]; got = [g[1:] for g in r['got'] if g[0] == i]
    Y.append([r['w'] == i, any(t <= 4 and h - l >= 20 for t, h, l in took), any(t <= 4 and h >= 24 and l == 0 for t, h, l in took) and r['w'] == i, any(t <= 4 and h >= 24 and l == 0 for t, h, l, _ in got), any(t <= 4 and h - l >= 20 for t, h, l, _ in got),
              np.mean([h - l for t, h, l in took if t in (2, 3, 4)] or [0]) / 100])
X, Y = np.array(X), np.array(Y, float); L = np.diag([4.] * len(names) + [1e-6] * (len(foes) + 1)); A = np.linalg.inv(X.T @ X + L); B = A @ X.T @ Y; S = Y - X @ B; nc = sum(k == 'card' for k, _ in names)
# the deck keeps its size, so only what one card is worth MORE than another can be told: each is given against the mean of all that move
K = np.eye(len(A)); K[:nc, :nc] -= 1 / nc; B, A = K @ B, K @ A @ K.T; sd = np.sqrt(np.diag(A)[:, None] * (S ** 2).mean(0))
print(len(rows), 'matches of', deck); print(f"{'':26}{'wins':>13}{'took 20+':>13}{'won 24+':>13}{'could win 24+':>14}{'could 20+':>13}{'takes, t2-4':>13}")
print(f"{'as drawn, mean':26}" + ''.join(f'{100 * m:13.1f}' for m in Y.mean(0)))
base = B[len(names):len(names) + len(foes)].mean(0); print(f"{'as served, by the fit':26}" + ''.join(f'{100 * m:13.1f}' for m in base))
for i, (k, n) in enumerate(names): print(f"{'+1 ' if k == 'card' else ''}{n:{23 if k == 'card' else 26}}" + ''.join(f'{100 * b:+7.1f} ±{196 * s:4.1f}' for b, s in zip(B[i], sd[i])))
