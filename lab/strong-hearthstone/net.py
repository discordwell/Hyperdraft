"""net.py JUDGE HARD-DIR DIR... [H=24] [EPOCHS=12]   is there more to know than a sum of weights?  a small net on top of JUDGE's sum, learned from the DIRs, loss on their last tenth and on HARD-DIR"""
import sys, json, glob, time, numpy as np
from scipy.sparse import csr_matrix, vstack
from pathlib import Path
sys.path.insert(0, '.')
from src.ai.hearthstone.judge import names
kv = dict(a.split('=') for a in sys.argv[1:] if '=' in a); jf, hard, *dirs = [a for a in sys.argv[1:] if '=' not in a]
H, E, LR, WD = int(kv.get('H', 24)), int(kv.get('EPOCHS', 12)), float(kv.get('LR', 0.003)), float(kv.get('WD', 1e-5)); V = names(); W = len(V)
def load(d):
    P = []
    for f in sorted(glob.glob(d + '/*.won')):
        s = f[:-4]; at, much, rows, won = (np.fromfile(s + e, t) for e, t in (('.at', np.int32), ('.much', np.float32), ('.rows', np.int32), ('.won', np.float32)))
        P.append((csr_matrix((much, at, rows), shape=(len(won), W)), won))
    return P
Tr, Te = [], []
for d in dirs:
    for X, y in load(d): k = int(.9 * len(y)); Tr.append((X[:k], y[:k])); Te.append((X[k:], y[k:]))
Hd = load(hard); cat = lambda P: (vstack([p[0] for p in P]).tocsr(), np.concatenate([p[1] for p in P]).astype(np.float32))
(X, y), (Xt, yt), (Xh, yh) = cat(Tr), cat(Te), cat(Hd)
b = json.loads(Path(jf).read_text()); w = np.array([b.get(n, 0.0) for n in V], np.float32); one = b.get('one', 0.0)
sc = np.sqrt(np.asarray(X.multiply(X).sum(0)).ravel() / np.maximum(1, np.asarray((X != 0).sum(0)).ravel())); sc[sc == 0] = 1; D = lambda M: M.multiply(1 / sc).tocsr().astype(np.float32)
base = [M @ w + one for M in (X, Xt, Xh)]; X, Xt, Xh = D(X), D(Xt), D(Xh)
rng = np.random.default_rng(1); A = (rng.normal(0, .08, (W, H))).astype(np.float32); c = np.zeros(H, np.float32); v = np.zeros(H, np.float32); l = np.zeros(W, np.float32); o = np.zeros(1, np.float32)
P = [A, c, v, l, o]; m = [np.zeros_like(p) for p in P]; q = [np.zeros_like(p) for p in P]; t = 0
L = lambda z, y: float(np.mean(np.logaddexp(0, z) - y * z))
def out(M, b0): h = np.tanh(M @ A + c); return b0 + M @ l + h @ v + o[0]
print('sum of weights: seen', round(L(base[0], y), 4), 'unseen', round(L(base[1], yt), 4), 'hard', round(L(base[2], yh), 4)); t0 = time.time()
for e in range(E):
    order = rng.permutation(len(y)); lr = LR * (1 - e / E)
    for s in range(0, len(y), 512):
        i = order[s:s + 512]; M = X[i]; h = np.tanh(M @ A + c); z = base[0][i] + M @ l + h @ v + o[0]; g = (1 / (1 + np.exp(-z)) - y[i]) / len(i); gh = np.outer(g, v) * (1 - h * h)
        G = [M.T @ gh + WD * A, gh.sum(0), h.T @ g + WD * v, M.T @ g + WD * l, np.array([g.sum()])]; t += 1
        for p, a, r, d in zip(P, m, q, G):
            a *= .9; a += .1 * d; r *= .999; r += .001 * d * d; p -= (lr * (a / (1 - .9 ** t)) / (np.sqrt(r / (1 - .999 ** t)) + 1e-7)).astype(np.float32)
    print(e, f"seen {L(out(X, base[0]), y):.4f} unseen {L(out(Xt, base[1]), yt):.4f} hard {L(out(Xh, base[2]), yh):.4f} {time.time()-t0:.0f}s", flush=True)
if 'TO' in kv: np.savez(kv['TO'], A=A / sc[:, None], c=c, v=v, l=l / sc, o=o)
