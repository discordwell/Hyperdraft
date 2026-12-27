"""fitn.py OUT CELLS ROWS...   a small net that reads a laid card; writes numbers for C++ (OUT.txt) and Python (OUT.json)"""
import sys, json, numpy as np, warnings; warnings.filterwarnings('ignore')
from sklearn.neural_network import MLPClassifier as M
BF = 56; out, cells = sys.argv[1], int(sys.argv[2])
Ds = [np.fromfile(f, np.float32).reshape(-1, BF + 4) for f in sys.argv[3:]]
for i, d in enumerate(Ds): d[:, 2] += 100000 * i
D = np.concatenate(Ds); y, b, grp, stop, X = D[:, 0], D[:, 1], D[:, 2].astype(int), D[:, 3], D[:, 4:]
rng = np.random.default_rng(0); hold = rng.permutation(1000000)[grp] % 8 == 0
ll = lambda p, y: -np.mean(np.where(y > .5, np.log(np.clip(p, 1e-4, 1)), np.log(np.clip(1 - p, 1e-4, 1))))
mu, sd = X[~hold].mean(0), X[~hold].std(0); sd[sd < 1e-6] = 1; Z = (X - mu) / sd
best = None
for a in (3e-3, 3e-2):
    m = M((cells,), alpha=a, max_iter=80, early_stopping=True, n_iter_no_change=8, learning_rate_init=2e-3, random_state=1).fit(Z[~hold], y[~hold])
    p = m.predict_proba(Z[hold])[:, 1]; l = ll(p, y[hold])
    print(f"{len(D)} rows; alpha {a}: held {l:.4f} (belief {ll(b[hold], y[hold]):.4f}); start {ll(p[stop[hold]==0], y[hold&(stop==0)]):.4f} door {ll(p[stop[hold]==1], y[hold&(stop==1)]):.4f}; right {np.mean((p>.5)==(y[hold]>.5)):.3f}", flush=True)
    if best is None or l < best[0]: best = (l, m)
m = best[1]; W, V = m.coefs_; B, C = m.intercepts_
A = (W / sd[:, None]).T; bias = B - A @ mu  # on the raw facts
np.savetxt(out + '.txt', np.concatenate([[cells, BF], np.column_stack([bias, V[:, 0], A]).ravel(), [C[0]]]), fmt='%.7g')
json.dump({"in": [[round(float(x), 5) for x in r] for r in A], "bias": [round(float(x), 5) for x in bias], "out": [round(float(x), 5) for x in V[:, 0]], "base": round(float(C[0]), 5)}, open(out + '.json', 'w'))
f = 1 / (1 + np.exp(-(np.maximum(0, X[hold] @ A.T + bias) @ V[:, 0] + C[0]))); print('same as written', abs(f - m.predict_proba(Z[hold])[:, 1]).max())
