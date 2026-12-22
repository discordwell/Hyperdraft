"""fit2.py START TO RIDGES DIR[*WEIGHT]...   a judge fitted from START to the positions in the folders (feat.py), held to START by each ridge in turn;
five folds by blocks of the first folder say which ridge is best; that one is fitted on everything. Needs numpy, scipy."""
import sys, json, glob, numpy as np
from scipy.sparse import csr_matrix, vstack
from scipy.optimize import minimize
from pathlib import Path
sys.path.insert(0, '.')
from src.ai.hearthstone.judge import names
start, to, ridges, *dirs = sys.argv[1:]; ridges = [float(x) for x in ridges.split(',')]; V = names(); W = len(V)
def load(d):
    parts = []
    for f in sorted(glob.glob(d + '/*.won')):
        s = f[:-4]; at, much, rows, won = (np.fromfile(s + e, t) for e, t in (('.at', np.int32), ('.much', np.float32), ('.rows', np.int32), ('.won', np.float32)))
        parts.append((csr_matrix((much.astype(np.float64), at, rows), shape=(len(won), W)), won.astype(np.float64)))
    return vstack([p[0] for p in parts]).tocsr(), np.concatenate([p[1] for p in parts])
sets = []
for d in dirs:
    d, _, w = d.partition('*'); X, y = load(d); sets.append((X, y, float(w or 1))); print(d, X.shape[0], 'positions, weight', w or 1)
before = json.loads(Path(start).read_text()); w0 = np.array([before.get(n, 0.0) for n in V]); w0[0] = before.get('one', 0.0)
one = lambda X: X + csr_matrix((np.ones(X.shape[0]), (np.arange(X.shape[0]), np.zeros(X.shape[0], int))), shape=X.shape)
sets = [(one(X), y, w) for X, y, w in sets]
A = vstack([X for X, _, _ in sets]).tocsr(); size = np.sqrt(np.asarray(A.multiply(A).mean(0)).ravel()); size[size == 0] = 1  # over all rows: a rare thing moves less
scale = np.sqrt(np.asarray(A.multiply(A).sum(0)).ravel() / np.maximum(1, np.asarray((A != 0).sum(0)).ravel())); scale[scale == 0] = 1
S = [(X.multiply(1 / scale).tocsr(), y, w) for X, y, w in sets]; s0 = w0 * scale
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -40, 40)))
loss = lambda z, y: float(np.mean(np.logaddexp(0, z) - y * z))
def fit(data, ridge):
    def f(d):
        v, g = ridge / 2 * d @ d, ridge * d
        for X, y, w in data:
            z = X @ (s0 + d); v += w * float(np.sum(np.logaddexp(0, z) - y * z)); g = g + w * (X.T @ (sig(z) - y))
        return v, g
    r = minimize(f, np.zeros(W), jac=True, method='L-BFGS-B', options=dict(maxiter=300)); return s0 + r.x
X, y, w = S[0]; n = len(y); K = 5; fold = np.minimum(K - 1, np.arange(n) * K // n)
print(f'start on the first folder: loss {loss(X @ s0, y):.4f}, right {np.mean((X @ s0 > 0) == (y > .5)):.3f}'); best = None
for r in ridges:
    z = np.zeros(n)
    for k in range(K):
        t = fold == k; z[t] = X[t] @ fit([(X[~t], y[~t], w)] + S[1:], r)
    l = loss(z, y); print(f'ridge {r:g}: unseen loss {l:.4f}, right {np.mean((z > 0) == (y > .5)):.3f}', flush=True)
    if best is None or l < best[0]: best = (l, r)
if to != '-':
    v = fit(S, best[1]) / scale; got = {a: round(float(b), 4) for a, b in zip(V, v) if abs(b) >= 5e-5}; got['one'] = round(float(v[0]), 4)
    Path(to).write_text(json.dumps(got, indent=0, sort_keys=True) + '\n'); print('ridge', best[1], '->', to)
