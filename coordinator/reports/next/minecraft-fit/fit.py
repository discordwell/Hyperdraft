"""fit.py datadir procs [rows a game] [start.json] [out.json]: fits the weights of bot.value to who won."""
import sys, os, json, pickle, glob, random, multiprocessing as mp; sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import numpy as np
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
import importlib.util
def names():
    out = [("W", k) for k in B.W] + [("KEY", k) for k in B.KEY] + [("SPECIAL", k) for k in sorted(C.CARDS) if k not in ("Bed", "Wall", "Torch") and C.CARDS[k].kind != "event"] + [("MAT", i) for i in range(5)]
    return out
def getp(p):
    if p[0] == "SPECIAL" and p[1] not in B.SPECIAL:
        c = C.CARDS[p[1]]; return 0.0 if c.mob else 4.0 if c.kind == 'gear' else 1.0 + sum(c.cost)
    return (list(B.MAT) if p[0] == "MAT" else getattr(B, p[0]))[p[1]]
def setp(p, v):
    if p[0] == "MAT": m = list(B.MAT); m[p[1]] = v; B.MAT = tuple(m)
    else: getattr(B, p[0])[p[1]] = v
    B.retune()
def world(t):
    w = C.World.__new__(C.World); i = C.World.__slots__.index('rush')
    if len(t) < len(C.World.__slots__): t = t[:i] + (-1,) + t[i:]
    for k, v in zip(C.World.__slots__, t): setattr(w, k, v)
    return w
def decks_of(w):
    out = [0.0] * 5; D = list(W.DECKS)
    for i in (0, 1):
        first = {n for c, n in w.names.items() if c[0] == 'ab'[i]}
        k = next(j for j, d in enumerate(D) if first <= set(W.DECKS[d]) )
        out[k] += 1.0 if i == w.me else -1.0
    return out
def rows(a):
    path, per, load = a
    if load: apply_(load)
    rng = random.Random(path); G = pickle.load(open(path, "rb")); X = []; Y = []; Z = []
    P = names(); ws = []
    for gi, (pos, over) in enumerate(G):
        pick = rng.sample(pos, min(per, len(pos)))
        for ph, t in pick:
            w = world(t); ws.append((w, w.me)); Y.append(float(over == w.me)); Z.append((ph, hash((path, gi)) % 1000003, 1.0 / len(pick), w.turn, *decks_of(w)))
    v0 = np.array([B.value(w, me) for w, me in ws]); G_ = np.zeros((len(ws), len(P)))
    for j, p in enumerate(P):
        x = getp(p); h = 0.05 * max(abs(x), 0.2); setp(p, x + h)
        G_[:, j] = (np.array([B.value(w, me) for w, me in ws]) - v0) / h; setp(p, x)
    old = None
    if os.path.exists("/tmp/mcb/bot_0.py"):
        sp = importlib.util.spec_from_file_location("bot0", "/tmp/mcb/bot_0.py"); m = importlib.util.module_from_spec(sp); sys.modules["bot0"] = m; sp.loader.exec_module(m)
        old = np.array([m.value(w, me) for w, me in ws])
    return v0, G_, np.array(Y), np.array(Z), old
def apply_(d):
    for k, v in d.items():
        a, b = k.split("/", 1); setp((a, int(b) if a == "MAT" else b), v)
def sig(z): return 1 / (1 + np.exp(-np.clip(z, -40, 40)))
def nll(z, y, w): p = np.clip(sig(z), 1e-9, 1 - 1e-9); return -(w * (y * np.log(p) + (1 - y) * np.log(1 - p))).sum() / w.sum()
def newton(X, y, w, prior_sd, mean, it=30):
    b = mean.copy(); lam = 1 / prior_sd ** 2
    for _ in range(it):
        p = sig(X @ b); g = X.T @ (w * (p - y)) + lam * (b - mean); H = (X.T * (w * p * (1 - p))) @ X + np.diag(lam)
        d = np.linalg.solve(H, g); b -= d
        if abs(d).max() < 1e-7: break
    return b, np.sqrt(np.diag(np.linalg.inv(H)))
def main():
    data, procs, per = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 8
    start = json.load(open(sys.argv[4])) if len(sys.argv) > 4 and sys.argv[4] != "-" else None; out = sys.argv[5] if len(sys.argv) > 5 else None
    spread = float(os.environ.get("SPREAD", "0.5"))
    with mp.get_context("fork").Pool(procs) as pool: got = pool.map(rows, [(f, per, start) for f in sorted(glob.glob(data + "/*.pkl"))])
    if start: apply_(start)
    v0, G, y, Z = (np.concatenate([g[i] for g in got]) for i in range(4)); old = np.concatenate([g[4] for g in got])
    ph, game, wt = Z[:, 0], Z[:, 1], Z[:, 2] * 2.0; hold = (game.astype(int) % 5) == 0; tr = ~hold
    P = names(); one = np.column_stack([ph == 0, ph == 1, Z[:, 4:]]).astype(float); cap = lambda v: np.clip(v, -200, 200)
    print("rows", len(y), "games", len(set(game)))
    for name, v in (("old", old), ("new unfitted", v0)):
        X = np.column_stack([cap(v), one]); b, _ = newton(X[tr], y[tr], wt[tr], np.array([10.] * 3 + [2.] * 5), np.zeros(8)); print(f"{name}: scale {1/b[0]:.1f} holdout nll {nll(X[hold]@b, y[hold], wt[hold]):.4f} train {nll(X[tr]@b, y[tr], wt[tr]):.4f} bias {b[1:]}")
        k = b[0]; k0 = b
    th = np.array([getp(p) for p in P]); sd = np.array([max(spread * abs(t), (1.2 if C.CARDS[p[1]].mob else 2.0) if p[0] == 'SPECIAL' else 0.15) for t, p in zip(th, P)])
    sd *= float(os.environ.get('TIGHT', '1'))
    X = np.column_stack([cap(v0), one, G]); mean = np.concatenate([k0, np.zeros(len(P))]); prior = np.concatenate([[1e-3 * k0[0], 10, 10] + [2.] * 5, k0[0] * sd])
    b, se = newton(X[tr], y[tr], wt[tr], prior, mean); print(f"fitted: holdout nll {nll(X[hold]@b, y[hold], wt[hold]):.4f} train {nll(X[tr]@b, y[tr], wt[tr]):.4f}")
    b, se = newton(X, y, wt, prior, mean); d = b[8:] / b[0]; sd_ = se[8:] / b[0]; print('decks', b[3:8])
    print("scale", 1 / b[0], "bias", b[1:3])
    new = {}
    for j, p in enumerate(P):
        new[f"{p[0]}/{p[1]}"] = round(float(th[j] + d[j]), 3)
        print(f"  {p[0]:8s}{str(p[1]):32s}{th[j]:7.2f} -> {th[j]+d[j]:7.2f}  (+-{sd_[j]:.2f})", "**" if abs(d[j]) > 2 * sd_[j] else "")
    if out: json.dump(new, open(out, "w"), indent=0)
if __name__ == "__main__": main()
