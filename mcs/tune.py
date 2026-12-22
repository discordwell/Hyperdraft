"""tune.py GAMES COUNT PROCS T;T;T   found within each room, over the sure and the dead"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O, src.ai.minecraft.win as N
ROOMS = (100, 300, 1000, 3000, 6000)
def one(a):
    t, jobs = a; N.T[:] = t; out = []
    for kind, st in jobs:
        t0 = time.process_time(); f = N.far(st, st.me)
        if kind == "none": N.winning(st, 2000); out.append((kind, f, time.process_time() - t0)); continue
        out.append((kind, f, next((r for r in ROOMS if N.winning(st, r)), 0)))
    return tuple(t), out
def load(a):
    x, rs = a; ts = list(replay(x)); out = []
    for r in rs:
        w, acts = ts[r["i"]]; me = w.me; w = w.copy()
        if r["sure"] or r["i"] % 7 == 0: out.append(("sure" if r["sure"] else "none", x["seed"], r["i"]))
        if r.get("dead"): out.append(("dead", x["seed"], r["i"]))
    return out
def job(a):
    t, x, ks = a; ts = list(replay(x)); jobs = []
    for kind, _, i in ks:
        w, acts = ts[i]; me = w.me; w = w.copy()
        if kind == "dead":
            for m in acts: C.apply(w, m)
        jobs.append((kind, O.blind(w, me)))
    return one((t, jobs))
if __name__ == "__main__":
    games = {}; by = {}
    for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
    for l in open(A[2]): r = json.loads(l); by.setdefault(r["seed"], []).append(r)
    ks = {s: load((games[s], rs)) for s, rs in by.items()}
    ts = [[float(q) for q in t.split(",")] for t in A[4].split(";")]
    with mp.Pool(int(A[3])) as p: res = p.map(job, [(t, games[s], k) for t in ts for s, k in ks.items() if k], 2)
    import itertools
    got = {}
    for tt, o in res: got.setdefault(tt, []).append(o)
    flat = {tt: [r for o in os for r in o if r[0] != "none"] for tt, os in got.items()}
    for a, b in itertools.combinations(flat, 2):
        both = [(x[0], min([q for q in (x[2], y[2]) if q] or [0])) for x, y in zip(flat[a], flat[b])]
        print("UNION", a, b, "sure", [sum(0 < q <= n for k, q in both if k == "sure") for n in ROOMS], "dead", [sum(0 < q <= n for k, q in both if k == "dead") for n in ROOMS])
    for t in ts:
        v = [r for tt, o in res if tt == tuple(t) for r in o]
        say = lambda k: [sum(0 < r[2] <= n for r in v if r[0] == k) for n in ROOMS]
        none = [r for r in v if r[0] == "none"]
        print(t, "sure", say("sure"), "dead", say("dead"), "none: mean ms", round(1000 * sum(r[2] for r in none) / len(none), 1), "| far of sure max", round(max(r[1] for r in v if r[0] == "sure"), 1), "dead", round(max(r[1] for r in v if r[0] == "dead"), 1), "none quartiles", [round(pct([r[1] for r in none], q), 1) for q in (.25, .5, .75)], flush=True)
