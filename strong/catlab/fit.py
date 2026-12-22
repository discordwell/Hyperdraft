"""fit.py OUT.txt RIDGE FILES...: weights of the judge from positions with who won"""
import sys, glob, numpy as np
from scipy.optimize import minimize
out, ridge, *files = sys.argv[1:]; NF = int(open('/tmp/strong/catlab/nf').read())
d = np.concatenate([np.fromfile(f, np.float32).reshape(-1, NF + 1) for f in files]).astype(np.float64); y, X = d[:, 0], d[:, 1:]
test = np.arange(len(y)) % 9000 >= 8100; A, b = X[~test], y[~test]; r = float(ridge)
def f(w):
    z = A @ w; return np.sum(np.logaddexp(0, z) - b * z) + .5 * r * w @ w, A.T @ (1 / (1 + np.exp(-z)) - b) + r * w
w = minimize(f, np.zeros(NF), jac=True, method='L-BFGS-B', options={'maxiter': 400}).x
z = X[test] @ w; print(len(y), 'positions; unseen: loss %.4f right %.1f; learned from: %.4f' % (np.mean(np.logaddexp(0, z) - y[test] * z), 100 * np.mean((z > 0) == (y[test] > 0)), f(w)[0] / len(b)))
sd = np.where(X[test][:, 11:21].any(1))[0]
for R in (9, 7, 5, 3, 1):
    k = X[test][:, 0] * 0 + 1 > 0; k = np.abs(X[test][:, 1] / X[test][:, 0] - R / 10) < .01; print('  rounds left', R, 'right %.1f' % (100 * np.mean((z[k] > 0) == (y[test][k] > 0))), end='')
print(); open(out, 'w').write('\n'.join('%.5f' % x for x in w) + '\n')
