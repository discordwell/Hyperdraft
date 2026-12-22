"""fitsib.py START TO RIDGE DIR...   START moved so that it tells the ways to play one turn apart as playing them on does; each turn has a number of its own for what all its ways share"""
import sys, json, glob, numpy as np
from scipy.sparse import csr_matrix, vstack, hstack
from scipy.optimize import minimize
from pathlib import Path
sys.path.insert(0, '.')
from src.ai.hearthstone.judge import names
start, to, ridge, *dirs = sys.argv[1:]; ridge = float(ridge); V = names(); W = len(V); XS, Y, G, g0 = [], [], [], 0
for d in dirs:
    for f in sorted(glob.glob(d + '/*.of')):
        s = f[:-3]; at, much, rows, won, of = (np.fromfile(s + e, t) for e, t in (('.at', np.int32), ('.much', np.float32), ('.rows', np.int32), ('.won', np.float32), ('.of', np.int32)))
        XS.append(csr_matrix((much.astype(float), at, rows), shape=(len(won), W))); Y.append(won.astype(float)); G.append(of + g0); g0 += of.max() + 1
X, y, g = vstack(XS).tocsr(), np.clip(np.concatenate(Y), .005, .995), np.concatenate(G); _, g = np.unique(g, return_inverse=True); n, k = len(y), g.max() + 1
b = json.loads(Path(start).read_text()); w0 = np.array([b.get(a, 0.0) for a in V]); one = b.get('one', 0.0)
sc = np.sqrt(np.asarray(X.multiply(X).sum(0)).ravel() / np.maximum(1, np.asarray((X != 0).sum(0)).ravel())); sc[sc == 0] = 1; X = X.multiply(1 / sc).tocsr(); s0 = w0 * sc
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -40, 40)))
def fit(tr, r):
    Xt, yt, gt = X[tr], y[tr], g[tr]; z0 = Xt @ s0 + one
    def f(p):
        d, c = p[:W], p[W:]; z = z0 + Xt @ d + c[gt]; e = sig(z) - yt
        return np.sum(np.logaddexp(0, z) - yt * z) + r / 2 * d @ d + .01 * c @ c, np.concatenate([Xt.T @ e + r * d, np.bincount(gt, e, k) + .02 * c])
    return minimize(f, np.zeros(W + k), jac=True, method='L-BFGS-B', options=dict(maxiter=250)).x[:W]
def apart(v, on):
    """how well v orders the ways of a turn: what the way it likes best comes to less the mean of the turn, and the square of the differences"""
    z = X[on] @ v; gg, yy = g[on], y[on]; order = np.lexsort((-z, gg)); first = np.r_[True, gg[order][1:] != gg[order][:-1]]; pick = yy[order][first]
    m = np.bincount(gg, yy, k) / np.maximum(1, np.bincount(gg, minlength=k)); top = np.zeros(k); np.maximum.at(top, gg, yy); u = np.unique(gg); return f'picks +{100*np.mean(pick - m[u]):.2f} of +{100*np.mean(top[u] - m[u]):.2f}'
te = g % 5 == 0; print(n, 'ways', k, 'turns; start on the unseen fifth:', apart(s0, te))
for r in ([ridge] if ridge > 0 else [3, 10, 30, 100]): print('ridge', r, 'unseen:', apart(s0 + fit(~te, r), te), ' seen:', apart(s0 + fit(~te, r), ~te), flush=True)
v = (s0 + fit(np.ones(n, bool), ridge if ridge > 0 else 10)) / sc; got = {a: round(float(x), 4) for a, x in zip(V, v) if abs(x) >= 5e-5}; got['one'] = one
Path(to).write_text(json.dumps(got, indent=0, sort_keys=True) + '\n'); print('->', to)
d = sorted(zip(np.abs(v - w0) * sc, V, w0, v), reverse=True)[:25]; print(' '.join(f'{a} {x:+.2f}->{y_:+.2f};' for _, a, x, y_ in d))
