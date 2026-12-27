"""fitp.py OUT CELLS ROWS...   a judge of a position (chance the guards win), held-out loss against the net of today; inputs wide() [and extra()]"""
import sys, numpy as np, warnings; warnings.filterwarnings('ignore')
from sklearn.neural_network import MLPClassifier as M
from sklearn.ensemble import HistGradientBoostingClassifier as H
out, cells = sys.argv[1], int(sys.argv[2]); W = 89 - 3
Ds = [np.fromfile(f, np.float32).reshape(-1, W + 3) for f in sys.argv[3:]]
for i, d in enumerate(Ds): d[:, 1] += 1e6 * i
D = np.concatenate(Ds); y, g, now, X = D[:, 0], D[:, 1].astype(int), D[:, 2], D[:, 3:]; XF = W - 34
u, inv = np.unique(g, return_inverse=True); hold = (np.random.default_rng(0).permutation(len(u)) % 6 == 0)[inv]
ll = lambda p, y: -np.mean(np.where(y > .5, np.log(np.clip(p, 1e-4, 1)), np.log(np.clip(1 - p, 1e-4, 1))))
sq = lambda p, y: np.mean((p - y) ** 2)
print(len(D), 'rows of', len(u), 'matches; guards win', y.mean(), 'today', ll(now[hold], y[hold]), sq(now[hold], y[hold]), flush=True)
for name, cols in (('wide', XF), ('wide+extra', W)):
    Z = X[:, :cols]; mu, sd = Z[~hold].mean(0), Z[~hold].std(0); sd[sd < 1e-6] = 1; Q = (Z - mu) / sd
    t = H(max_iter=300, learning_rate=.05, max_leaf_nodes=15, min_samples_leaf=100, l2_regularization=5, early_stopping=True).fit(Z[~hold], y[~hold])
    p = t.predict_proba(Z[hold])[:, 1]; print(name, 'trees', ll(p, y[hold]), sq(p, y[hold]), flush=True)
    for c in (cells,):
        m = M((c,), alpha=.1, max_iter=60, early_stopping=True, n_iter_no_change=6, learning_rate_init=1e-3, random_state=1).fit(Q[~hold], y[~hold])
        p = m.predict_proba(Q[hold])[:, 1]; print(name, 'net', c, ll(p, y[hold]), sq(p, y[hold]), 'and trees', ll((p + t.predict_proba(Z[hold])[:, 1]) / 2, y[hold]), flush=True)
