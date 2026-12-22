"""cal.py JUDGE TO DIR [TESTDIR]   only what a pairing of decks is worth from the start (match.A.B) set anew by who won; how things weigh against each other stays"""
import sys, json, glob, numpy as np
from scipy.sparse import csr_matrix, vstack
from scipy.optimize import minimize
from pathlib import Path
sys.path.insert(0, '.')
from src.ai.hearthstone.judge import names
a, to, *dirs = sys.argv[1:]; V = names(); W = len(V); M = [i for i, n in enumerate(V) if n.startswith('match.')]
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -40, 40))); loss = lambda z, y: float(np.mean(np.logaddexp(0, z) - y * z))
def load(d):
    parts = []
    for f in sorted(glob.glob(d + '/*.won')):
        s = f[:-4]; at, much, rows, won = (np.fromfile(s + e, t) for e, t in (('.at', np.int32), ('.much', np.float32), ('.rows', np.int32), ('.won', np.float32)))
        parts.append((csr_matrix((much.astype(float), at, rows), shape=(len(won), W)), won.astype(float)))
    return vstack([p[0] for p in parts]).tocsr(), np.concatenate([p[1] for p in parts])
b = json.loads(Path(a).read_text()); w = np.array([b.get(n, 0.0) for n in V]); one = b.get('one', 0.0); w[0] = 0
X, y = load(dirs[0]); z = X @ w + one; P = X[:, M].tocsr()
f = lambda d: (np.sum(np.logaddexp(0, z + P @ d) - y * (z + P @ d)) + 5 * d @ d, P.T @ (sig(z + P @ d) - y) + 10 * d)
d = minimize(f, np.zeros(len(M)), jac=True, method='L-BFGS-B').x
print(f'loss {loss(z, y):.4f} -> {loss(z + P @ d, y):.4f}')
for t in dirs[1:]:
    X, y = load(t); z = X @ w + one; print(f'{t}: {len(y)} positions, loss {loss(z, y):.4f} -> {loss(z + X[:, M] @ d, y):.4f}')
for i, x in zip(M, d): w[i] += x
got = {n: round(float(x), 4) for n, x in zip(V, w) if abs(x) >= 5e-5}; got['one'] = one
Path(to).write_text(json.dumps(got, indent=0, sort_keys=True) + '\n'); print('->', to); print('moved', ' '.join(f'{V[i][6:]} {x:+.1f}' for i, x in sorted(zip(M, d), key=lambda t: -abs(t[1]))[:30]))
