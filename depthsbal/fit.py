"""fit.py TO FILES... --ridge R : logistic weights; whole files' tails held out"""
import json, sys, argparse, numpy as np
from scipy.optimize import minimize
from scipy.sparse import csr_matrix
ap = argparse.ArgumentParser(); ap.add_argument("to"); ap.add_argument("files", nargs="+"); ap.add_argument("--ridge", type=float, default=20); ap.add_argument("--no", default=""); ap.add_argument("--start", default="", help="weights the ridge pulls toward")
a = ap.parse_args(); index = {}; at, much, starts, won = [], [], [0], []
for part in a.files:
    for line in open(part):
        try: y, row = json.loads(line)
        except ValueError: continue
        won.append(y)
        for k, x in row.items():
            if a.no and k.startswith(tuple(a.no.split(","))): continue
            at.append(index.setdefault(k, len(index))); much.append(x)
        starts.append(len(at))
n = len(won); X = csr_matrix((np.array(much, float), np.array(at), np.array(starts)), shape=(n, len(index))); y = np.array(won, float)
often = np.bincount(at, minlength=len(index)) >= 60; X = X @ csr_matrix(np.diag(often.astype(float)))
test = np.arange(n) % 5000 >= 4500; A, b = X[~test], y[~test]
# "me." rows are the difference between the two seats: they are held to nought harder
R = np.array([a.ridge * (3 if k.startswith("me.") else 4 if k.startswith("Flagship") else 1) for k in index])
prior = json.load(open(a.start)) if a.start else {}
for k in prior:
    if k not in index: print("not met:", k)
P = np.array([prior.get(k, 0.0) for k in index])
def f(w):
    z = A @ w; d = w - P; return float(np.sum(np.logaddexp(0, z) - b * z) + .5 * (R * d) @ d), A.T @ (1 / (1 + np.exp(-np.clip(z, -40, 40))) - b) + R * d
if a.start: z = X[test] @ P; print(f"the start itself: held out loss {np.mean(np.logaddexp(0, z) - y[test]*z):.4f} right {100*np.mean((z>0)==(y[test]>0)):.1f}")
w = minimize(f, P.copy(), jac=True, method="L-BFGS-B", options={"maxiter": 800}).x; z = X[test] @ w
print(f"{n} positions, {len(index)} names; held out loss {np.mean(np.logaddexp(0, z) - y[test]*z):.4f} right {100*np.mean((z>0)==(y[test]>0)):.1f}; learned loss {f(w)[0]/len(b):.4f}")
json.dump({k: round(float(w[i]), 4) for k, i in sorted(index.items()) if abs(w[i]) >= 5e-4}, open(a.to, "w"), indent=0)
