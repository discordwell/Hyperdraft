"""esfit.py SCALE BASE OUT STEP FILES : gradient of winning by weight, for all fleets and what each fleet adds; OUT = BASE + STEP * (what the fit says, shrunk)"""
import json, sys, numpy as np
from scipy.optimize import minimize
FL = {"wolfpack": "Flagship Fenris", "silent": "Flagship Umbra", "carrier": "Flagship Aurora", "deep": "Flagship Leviathan"}
scale = json.load(open(sys.argv[1])); names = sorted(scale); base = json.load(open(sys.argv[2])); step = float(sys.argv[4])
y, A, B, fa, fb = [], [], [], [], []
for f in sys.argv[5:]:
    for l in open(f):
        try: w, d, a, b = json.loads(l)
        except ValueError: continue
        y.append(w); A.append(a); B.append(b); fa.append(d[0]); fb.append(d[1])
A, B, y = np.array(A), np.array(B), np.array(y, float); fa, fb = np.array(fa), np.array(fb); n = len(y); test = np.arange(n) % 10 == 9
free = [i for i, k in enumerate(names) if not k.startswith(("water.", "force.", "hand.", "me."))]
cols = [A - B] + [A[:, free] * (fa == f)[:, None] - B[:, free] * (fb == f)[:, None] for f in FL]
label = names + [f"{FL[f]}.{names[i]}" for f in FL for i in free]; size = [scale[k] for k in names] + [scale[names[i]] for f in FL for i in free]
X = np.hstack(cols); R0 = np.array([1.0] * len(names) + [4.0] * (len(label) - len(names)))
def fit(A, b, ridge):
    def f(w): z = A @ w; return np.sum(np.logaddexp(0, z) - b * z) + .5 * ridge * (R0 * w) @ w, A.T @ (1 / (1 + np.exp(-z)) - b) + ridge * R0 * w
    return minimize(f, np.zeros(A.shape[1]), jac=True, method="L-BFGS-B").x
best = None
for r in (100, 300, 1000, 3000, 10000):
    w = fit(X[~test], y[~test], r); z = X[test] @ w; loss = np.mean(np.logaddexp(0, z) - y[test] * z); print(r, f"held out {loss:.4f} right {100*np.mean((z>0)==(y[test]>0)):.1f}")
    if best is None or loss < best[0]: best = (loss, r)
w = fit(X, y, best[1]); se = 1 / np.sqrt(n * .25 * X.var(axis=0)); o = np.argsort(-abs(w / se)); print(n, "matches; ridge", best[1])
print("; ".join(f"{label[i]} {w[i]/se[i]:+.1f}" for i in o[:50]))
out = dict(base)
for i, k in enumerate(label): out[k] = round(out.get(k, 0.0) + step * w[i] * size[i], 4)
json.dump(out, open(sys.argv[3], "w"), indent=0); print("gain in logits the fit promises at step 1:", round(float((w[:len(names)] ** 2).sum()), 3))
