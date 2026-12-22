"""again.py GAMES COUNT PROCS K LABEL [level]   the bot of MCROOT on every counted position, K tries each: takes the sure win? lives past what lies open?"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O
from count import win
def one(a):
    kind, x, i, K, level = a
    w, _ = list(replay(x))[i]; me = w.me; got = 0; th = []; ends = []; plans = 0
    for k in range(K):
        c = w.copy(); acts, t = turn(Lab(level, 9000 + k), c); th.append(t); ends.append(acts)
        if kind == "sure": got += c.over == me
        else: got += c.over == me or c.over is None and win(c, me, 40000)[0] is None
    return kind, x["seed"], i, got, th, ends[0]
if __name__ == "__main__":
    games = {}
    for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
    K = int(A[4]); jobs = []; level = A[6] if len(A) > 6 else "hard"; ln = {}
    for l in open(A[2]):
        r = json.loads(l)
        if r["sure"]: jobs.append(("sure", games[r["seed"]], r["i"], K, level)); ln[r["seed"], r["i"]] = len(r["sure"])
        elif r.get("dead") and r.get("escape") or r.get("passing") and "dead" in r and not r["dead"]: jobs.append(("dead", games[r["seed"]], r["i"], K, level))
    with mp.Pool(int(A[3]), maxtasksperchild=20) as p: res = p.map(one, jobs, 1)
    for kind in ("sure", "dead"):
        v = [r for r in res if r[0] == kind]; th = [t for r in v for t in r[4]]
        print(A[5], level, kind, "positions", len(v), "taken", sum(r[3] for r in v), "of", K * len(v), "| thinking median", round(pct(th, .5), 2), "p99", round(pct(th, .99), 2), "max", round(max(th), 2))
        print("   not always:", [(r[1], r[2], r[3]) + ((ln[r[1], r[2]],) if kind == "sure" else ()) for r in v if r[3] < K][:40])
