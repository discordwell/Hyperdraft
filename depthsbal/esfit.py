"""esfit.py SCALE BASE OUT STEP FILES : gradient of winning by weight; OUT = BASE + STEP * (what the fit says, shrunk)"""
import json, sys, numpy as np
from scipy.optimize import minimize
scale = json.load(open(sys.argv[1])); names = sorted(scale); base = json.load(open(sys.argv[2])); step = float(sys.argv[4])
y, X = [], []
for f in sys.argv[5:]:
    for l in open(f):
        try: w, d, e = json.loads(l)
        except ValueError: continue
        y.append(w); X.append(e)
X, y = np.array(X), np.array(y, float); n = len(y); test = np.arange(n) % 10 == 9
def fit(A, b, ridge):
    def f(w): z = A @ w; return np.sum(np.logaddexp(0, z) - b * z) + .5 * ridge * w @ w, A.T @ (1 / (1 + np.exp(-z)) - b) + ridge * w
    return minimize(f, np.zeros(A.shape[1]), jac=True, method="L-BFGS-B").x
for r in (100, 300, 1000, 3000, 10000):
    w = fit(X[~test], y[~test], r); z = X[test] @ w; print(r, f"held out {np.mean(np.logaddexp(0, z) - y[test]*z):.4f} right {100*np.mean((z>0)==(y[test]>0)):.1f}")
se = 1 / np.sqrt(n * .25 * X.var()); w = fit(X, y, 1.0); shrunk = w * np.maximum(0, 1 - (1.0 * se / np.maximum(1e-9, abs(w))) ** 2)
print(n, "matches, one standard error", round(se, 4)); o = np.argsort(-abs(w))
print("; ".join(f"{names[i]} {w[i]/se:+.1f}" for i in o[:45]))
out = dict(base)
for i, k in enumerate(names): out[k] = round(out.get(k, 0.0) + step * shrunk[i] * scale[k], 4)
json.dump(out, open(sys.argv[3], "w"), indent=0); print("predicted gain in logits at step 1:", round(float(w @ shrunk), 3))
