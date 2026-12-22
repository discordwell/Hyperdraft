"""fitb.py ROWS...   how much can be known of a laid card: today's belief, a line, trees, a small net (held back: whole pairings+matches)."""
import sys, numpy as np
BF = 56; D = np.concatenate([np.fromfile(f, np.float32).reshape(-1, BF + 4) for f in sys.argv[1:]])
y, b, grp, stop, X = D[:, 0], D[:, 1], D[:, 2], D[:, 3], D[:, 4:]
rng = np.random.default_rng(0); hold = rng.permutation(100000)[grp.astype(int)] % 5 == 0
ll = lambda p, y: -np.mean(np.where(y > .5, np.log(np.clip(p, 1e-4, 1)), np.log(np.clip(1 - p, 1e-4, 1))))
from sklearn.ensemble import HistGradientBoostingClassifier as H
from sklearn.linear_model import LogisticRegression as L
from sklearn.neural_network import MLPClassifier as M
from sklearn.preprocessing import StandardScaler as S
print(len(D), 'rows', hold.sum(), 'held; monsters', y.mean().round(3), 'at a stop', stop.mean().round(3))
def say(n, p): print(f"{n:28s} all {ll(p, y[hold]):.4f}  turn start {ll(p[stop[hold]==0], y[hold&(stop==0)]):.4f}  at a door {ll(p[stop[hold]==1], y[hold&(stop==1)]):.4f}  right {np.mean((p>.5)==(y[hold]>.5)):.3f}")
say('nothing', np.full(hold.sum(), y[~hold].mean())); say('belief now', b[hold])
sc = S().fit(X[~hold]); Z = sc.transform(X); 
old = L(max_iter=2000).fit(Z[~hold][:, :8], y[~hold]); say('its 8 facts, a line', old.predict_proba(Z[hold][:, :8])[:, 1])
al = L(max_iter=2000).fit(Z[~hold], y[~hold]); say('all facts, a line', al.predict_proba(Z[hold])[:, 1])
g = H(max_iter=300, learning_rate=.06, max_leaf_nodes=15, l2_regularization=1).fit(X[~hold], y[~hold]); pg = g.predict_proba(X[hold])[:, 1]; say('trees', pg)
m = M((24,), alpha=1e-3, max_iter=60, early_stopping=True, random_state=1).fit(Z[~hold], y[~hold]); say('net of 24', m.predict_proba(Z[hold])[:, 1])
for lo in np.arange(0, 1, .1):
    k = (pg >= lo) & (pg < lo + .1)
    if k.sum(): print(f"  trees say {lo:.1f}: {k.sum()} true {y[hold][k].mean():.2f} belief {b[hold][k].mean():.2f}")
from sklearn.inspection import permutation_importance
names = "l heat nights doors al st moved near laid hotter sumheat same overmax odoors barecells ghand gmoney gscore tscore thand tmoney turn wall shot alarm crew str open office still soon share worth old gwon twon ggone posts annex budget archivist ward theatre intake vela vale rem salt p gleft tleft run met".split()
q = np.where(hold)[0][:20000]; r = permutation_importance(g, X[q], y[q], scoring='neg_log_loss', n_repeats=3, random_state=0)
print(', '.join(f"{names[i] if i < len(names) else i} {r.importances_mean[i]:.3f}" for i in np.argsort(-r.importances_mean)[:18]))
