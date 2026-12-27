"""fitj.py OUT CELLS ALPHA ROWS...   the judge: chance the guards win from wide() (52 numbers); writes OUT.txt for C++ and OUT.json for Python"""
import sys, json, numpy as np, warnings; warnings.filterwarnings('ignore')
from sklearn.neural_network import MLPClassifier as M
out, cells, alpha = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); W = 86; XF = W - 34
Ds = [np.fromfile(f, np.float32).reshape(-1, W + 3) for f in sys.argv[4:]]
for i, d in enumerate(Ds): d[:, 1] += 1e6 * i
D = np.concatenate(Ds); y, g, now, X = D[:, 0], D[:, 1].astype(int), D[:, 2], D[:, 3:3 + XF]
u, inv = np.unique(g, return_inverse=True); hold = (np.random.default_rng(0).permutation(len(u)) % 8 == 0)[inv]
ll = lambda p, y: -np.mean(np.where(y > .5, np.log(np.clip(p, 1e-4, 1)), np.log(np.clip(1 - p, 1e-4, 1))))
mu, sd = X[~hold].mean(0), X[~hold].std(0); sd[sd < 1e-3] = 1; Q = (X - mu) / sd
m = M((cells,), alpha=alpha, max_iter=100, early_stopping=True, n_iter_no_change=8, learning_rate_init=7e-4, batch_size=256, random_state=1).fit(Q[~hold], y[~hold])
p = m.predict_proba(Q[hold])[:, 1]; seat = X[hold][:, 26] if XF > 26 else None
print(f"{len(D)} rows, {len(u)} matches; held {ll(p, y[hold]):.4f} square {np.mean((p-y[hold])**2):.4f}; today {ll(now[hold], y[hold]):.4f} {np.mean((now[hold]-y[hold])**2):.4f}; {m.n_iter_} rounds")
W1, V = m.coefs_; B, C = m.intercepts_; A = (W1 / sd[:, None]).T; bias = B - A @ mu
np.savetxt(out + '.txt', np.concatenate([[cells, XF], np.column_stack([bias, V[:, 0], A]).ravel(), [C[0]]]), fmt='%.7g')
json.dump({"in": [[round(float(x), 5) for x in r] for r in A], "bias": [round(float(x), 5) for x in bias], "out": [round(float(x), 5) for x in V[:, 0]], "base": round(float(C[0]), 5)}, open(out + '.json', 'w'))
