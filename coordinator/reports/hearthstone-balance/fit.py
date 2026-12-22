import pickle, sys, numpy as np
from scipy.optimize import minimize
R = []
for p in sys.argv[1:]: R += pickle.load(open(p, 'rb'))
R.sort(key=lambda x: x[0])
names = sorted(R[0][1][0][0]); 
drop = {'turn'}
X = np.array([[r[k] for k in names] for _, rows in R for r, y in rows]); y = np.array([y for _, rows in R for r, y in rows]); gid = np.array([s for s, rows in R for _ in rows]); turn = X[:, names.index('turn')]
test = gid % 5 == 0
print(len(y), 'rows', len(R), 'games, win rate of mover', y.mean())
cls = [i for i, n in enumerate(names) if n[:2] == 'my' or n[:3] == 'his']; val = names.index('value')
feat = [i for i, n in enumerate(names) if (n[:3] == 'me_' or n[:4] == 'foe_' or n in ('dead', 'near', 'kill', 'close'))]
sg = lambda z: 1 / (1 + np.exp(-np.clip(z, -30, 30)))
def fit(cols, lam, prior=None, Xs=X, extra=None):
    A = Xs[:, cols]; mu, sd = A[~test].mean(0), A[~test].std(0) + 1e-9; Z = np.c_[np.ones(len(A)), (A - mu) / sd]
    w0 = np.zeros(Z.shape[1]); lamv = np.full(Z.shape[1], lam); lamv[0] = 0
    def f(w):
        p = sg(Z[~test] @ w); t = y[~test]
        return -(t * np.log(p + 1e-12) + (1 - t) * np.log(1 - p + 1e-12)).sum() + (lamv * w * w).sum(), Z[~test].T @ (p - t) + 2 * lamv * w
    r = minimize(f, w0, jac=True, method='L-BFGS-B', options=dict(maxiter=2000))
    p = sg(Z @ r.x); loss = lambda s: -(y[s] * np.log(p[s] + 1e-12) + (1 - y[s]) * np.log(1 - p[s] + 1e-12)).mean()
    return loss(test), loss(~test), ((p > .5) == y)[test].mean(), r.x[1:] / sd, p
print('base rate loss', -(y.mean() * np.log(y.mean()) + (1 - y.mean()) * np.log(1 - y.mean())))
for nm, cols in (('value only', [val]), ('class only', cls), ('value+class', [val] + cls)):
    a = fit(cols, 1.0); print(nm, 'test %.4f train %.4f acc %.3f' % a[:3], 'coef of value %.4f' % (a[3][0]) if cols[0] == val else '')
for lam in (3, 30, 100, 300):
    a = fit(feat + cls, lam); print('features+class lam', lam, 'test %.4f train %.4f acc %.3f' % a[:3])
a = fit(feat + cls, 30)
w = dict(zip([names[i] for i in feat + cls], a[3]))
# in points where one Attack of mine = 1.05
unit = (w['me_atk'] + -w['foe_atk']) / 2 / 1.05
print('unit', unit, '=> scale for 3 in 4:', 1.0986 / unit)
for k in sorted({n[3:] for n in w if n[:3] == 'me_'} | {n[4:] for n in w if n[:4] == 'foe_'}):
    print(f"  {k:11} me {w.get('me_'+k, 0)/unit:6.2f}  foe {-w.get('foe_'+k, 0)/unit:6.2f}")
for k in ('dead', 'near', 'kill', 'close'): print(' ', k, round(w[k] / unit, 2))
print({k: round(v / unit, 1) for k, v in w.items() if k[:2] == 'my'})
