"""duel.py SECS PROCS SEED [levels]   the bot of MCROOT against the old one in the same tree, the same deals from both seats"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oldbot as OLD
LV = A[4].split(",") if len(A) > 4 else ["hard", "hard"]
def one(seed):
    rng = random.Random(seed); d = [rng.choice(NAMES), rng.choice(NAMES)]; out = []; th = [[], []]
    for new in (0, 1):
        w = C.new_world((DECKS[d[0]], DECKS[d[1]]), seed); w.log = None; w.tally = None
        bots = [None, None]; bots[new] = Lab(LV[0], seed * 2, mod=B); bots[1 - new] = Lab(LV[1], seed * 2 + 1, mod=OLD)
        while w.over is None and w.turn < 90:
            me = w.me; _, t = turn(bots[me], w); th[me != new].append(t)
        out.append(0.5 if w.over in (None, 2) else float(w.over == new))
    return seed, d, out, th
if __name__ == "__main__":
    secs, procs, seed = float(A[1]), int(A[2]), int(A[3]); t0 = time.time(); r = []
    with mp.Pool(procs, maxtasksperchild=10) as p:
        for x in p.imap_unordered(one, range(seed, seed + 100000)):
            r.append(x)
            if time.time() - t0 > secs: p.terminate(); break
    v = [sum(x[2]) / 2 for x in r]; n = len(v); m = sum(v) / n; sd = (sum((a - m) ** 2 for a in v) / max(1, n - 1) / n) ** .5
    print(f"new {LV[0]} against old {LV[1]}: {m:.3f} +- {1.96 * sd:.3f} of {2 * n} matches")
    for k, name in ((0, "new"), (1, "old")):
        th = [t for x in r for t in x[3][k]]; print(name, "turns", len(th), "median", round(pct(th, .5), 2), "mean", round(sum(th) / len(th), 2), "p99", round(pct(th, .99), 2), "slowest", round(max(th), 2))
    print("RAW", json.dumps(v))
