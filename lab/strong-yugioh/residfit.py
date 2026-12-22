import json, sys, numpy as np
rows = json.load(open(sys.argv[1])); names = list(rows[0][4]); decks = sorted({r[0] for r in rows})
v = np.clip(np.array([r[3] for r in rows]), .01, .99); y = np.array([r[5] for r in rows]); g = np.array([r[6] for r in rows]); z = np.log(v / (1 - v))
F = np.array([[r[4][k] for k in names] for r in rows], float); pair = np.array([[(r[0] == a) - (r[1] == a) for a in decks[1:]] for r in rows], float)
def fit(X, off=0):
    w = np.zeros(X.shape[1])
    for _ in range(12):
        p = 1 / (1 + np.exp(-(X @ w + off))); H = (X * (p * (1 - p))[:, None]).T @ X + 1e-6 * np.eye(X.shape[1]); w += np.linalg.solve(H, X.T @ (y - p))
    p = 1 / (1 + np.exp(-(X @ w + off))); S = X * (y - p)[:, None]; u = np.unique(g, return_inverse=True)[1]; C = np.zeros((u.max() + 1, X.shape[1])); np.add.at(C, u, S)
    Hi = np.linalg.inv(H); se = np.sqrt(np.diag(Hi @ (C.T @ C) @ Hi)); return w, se, ((p - y) ** 2).mean()
print(len(rows), 'turns', len(set(g)), 'matches; square as it is', ((v - y) ** 2).mean(), 'mean', v.mean(), y.mean())
o = np.ones((len(rows), 1))
w, se, e = fit(np.hstack([o, z[:, None]])); print('logit alone', w.round(3), se.round(3), e)
w, se, e = fit(np.hstack([o, z[:, None], pair])); print('decks', w.round(3), e)
use = [k for k in names if k not in ('my downs',)]
X = np.hstack([o, z[:, None], pair, F[:, [names.index(k) for k in use]]]); w, se, e = fit(X); print('all', e, 'z', w[1].round(3))
for k, a, b in zip(use, w[1 + 1 + pair.shape[1]:], se[2 + pair.shape[1]:]): print(f'  {k:14s} {a:+.3f} (+-{2*b:.3f})', '***' if abs(a) > 3 * b else '')
for k in ('my hand', 'my traps down', 'my new traps', 'my duds down', 'my set mons', 'my up mons', 'their hand', 'their downs'):
    c = F[:, names.index(k)]; print(k, ' '.join(f'{int(n)}: {100*(y[c==n]-v[c==n]).mean():+.1f} of {int((c==n).sum())}' for n in np.unique(c) if (c == n).sum() > 100))
