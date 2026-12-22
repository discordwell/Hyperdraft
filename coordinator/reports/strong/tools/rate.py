"""How well do ratings learned from quick play name the winner of Regular and Hard matches?   /tmp/db/np/bin/python rate.py"""
import json, sys, numpy as np, scipy.sparse as sp
from scipy.optimize import minimize
D = '/tmp/strong/data/'; cube = json.load(open(D + 'cube.json')); N = len(cube); P = .2
old = json.load(open('~/wt/strong/src/ai/draft/ratings.json')); OLD = np.array([(old.get(n, 2.7) - 3) * P for n in cube])
def load(*names, deck=False):
    R, C, X, y, lev, r = [], [], [], [], [], 0
    for p in names:
        for l in open(D + p):
            m = json.loads(l)
            for s, g in ((0, 1.), (1, -1.)):
                for i in m[4 + s if deck else 2 + s]: R.append(r); C.append(i); X.append(g)
            # how many cards that are no land each has seen, and who began
            R += [r, r]; C += [N, N + 1]; X += [len(m[2]) - len(m[3]) if not deck else 0., 1.]
            lv = m[9] if len(m) > 9 and m[9] else ['', '']; R.append(r); C.append(N + 2); X.append(float(lv[0] == 'hard') - float(lv[1] == 'hard'))
            y.append(m[0] == 0); r += 1
    return sp.csr_matrix((X, (R, C)), shape=(r, N + 3)), np.array(y, float)
def fit(A, y, mean, sd, free=1.):
    s = np.concatenate([np.full(N, sd * P), np.full(3, free)]); x0 = np.concatenate([mean, [0, 0, 0]])
    def f(x):
        z = A @ x; p = 1 / (1 + np.exp(-z)); d = (x - x0) / s
        return (np.logaddexp(0, z) - y * z).sum() + .5 * (d * d).sum(), A.T @ (p - y) + d / s
    return minimize(f, x0, jac=True, method='L-BFGS-B', options={'maxiter': 500}).x
def ll(x, A, y): z = A @ x; return (np.logaddexp(0, z) - y * z).mean(), ((z > 0) == (y > 0)).mean()
def scale(w, A, y):
    """the best multiple of card weights w, with the three others free: what these weights know, whatever their size"""
    B = sp.hstack([A[:, :N] @ sp.csr_matrix(w.reshape(-1, 1)), A[:, N:]]).tocsr(); x = np.zeros(4)
    g = lambda x: ((np.logaddexp(0, B @ x) - y * (B @ x)).sum(), B.T @ (1 / (1 + np.exp(-(B @ x))) - y))
    r = minimize(g, x, jac=True, method='BFGS'); se = np.sqrt(r.hess_inv[0, 0]); return r.x[0], se, r.fun / len(y)
if __name__ == '__main__':
    AQ, yq = load('q1.jsonl'); n = len(yq); cut = int(n * .8); print('quick matches', n)
    for sd in (.5, 1, 2):
        x = fit(AQ[:cut], yq[:cut], np.zeros(N), sd); print('quick, held out, sd', sd, np.round(ll(x, AQ[cut:], yq[cut:]), 4))
    print('old ratings on the same quick matches (multiple, se, loss)', np.round(scale(OLD, AQ[cut:], yq[cut:]), 4))
    x = fit(AQ, yq, np.zeros(N), 1.); q = x[:N]; print('correlation quick with old', round(np.corrcoef(q, OLD)[0, 1], 3), 'sd', q.std().round(3), OLD.std().round(3))
    for name in ('ex5.c', 'or3.c', 'or4.c', 'wh3.c'):
        A, y = load(name); print(name, len(y), 'nothing', np.round(scale(np.zeros(N) + 1e-9, A, y)[2], 4), '| quick', np.round(scale(q, A, y), 4), '| old', np.round(scale(OLD, A, y), 4))
    np.save(D + 'q.npy', q)
