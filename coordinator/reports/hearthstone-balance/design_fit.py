import pickle, sys, collections, numpy as np
from scipy.optimize import minimize
R = []
for p in sys.argv[1:]:
    if p.endswith('.pkl'): L, r = pickle.load(open(p, 'rb')); R += r
C = sorted(L); lam = 0.6
cols = {}
def col(k): return cols.setdefault(k, len(cols))
for x in C: col(('class', x))
col('first')
rows = []
for a, b, da, db, w, f in R:
    if w is None: continue
    z = collections.Counter(); z[col(('class', a))] += 1; z[col(('class', b))] -= 1; z[col('first')] += 1 if f == 0 else -1
    for c, d, s in ((a, da, 1), (b, db, -1)):
        for k, n in collections.Counter(d).items(): z[col((c, k))] += s * n
        for k, n in L[c].items(): z[col((c, k))] -= s * n
    rows.append((z, float(w == 0)))
X = np.zeros((len(rows), len(cols))); y = np.array([r[1] for r in rows])
for i, (z, _) in enumerate(rows):
    for k, v in z.items(): X[i, k] = v
lamv = np.full(len(cols), lam); lamv[[cols[('class', c)] for c in C]] = .01
def f(w):
    p = 1 / (1 + np.exp(-X @ w)); return -(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12)).sum() + (lamv * w * w).sum() / 2 * 10, X.T @ (p - y) + 10 * lamv * w
w = minimize(f, np.zeros(len(cols)), jac=True, method='L-BFGS-B').x
p = 1 / (1 + np.exp(-X @ w)); H = X.T @ (X * (p * (1 - p))[:, None]) + np.diag(10 * lamv); se = np.sqrt(np.diag(np.linalg.inv(H)))
print(len(rows), 'matches; points of a match won per copy (25 x logit), +- one standard error; * in the deck now')
for c in C:
    got = sorted(((w[i] * 25, se[i] * 25, k[1]) for k, i in cols.items() if k[0] == c), reverse=True)
    print(f"{c} {25*w[cols[('class', c)]]:+.0f}: " + '  '.join(f"{k}{'*'+str(L[c][k]) if k in L[c] else ''} {v:+.1f}" for v, s, k in got) + f"   (se {np.mean([s for _, s, _ in got]):.1f})")
