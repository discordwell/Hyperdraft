"""calib.py GAMES COUNT PROCS   how much room the bot's own search needs, by how far the win looks at the start"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O, src.ai.minecraft.win as N
ROOMS = (100, 200, 400, 800, 1500, 3000, 6000, 12000, 25000)
def need(st):
    for r in ROOMS:
        if N.winning(st, r): return r
    return 0
def one(a):
    kind, x, i = a
    w, acts = list(replay(x))[i]; me = w.me
    if kind == "dead":
        for m in acts: C.apply(w, m)
    st = O.blind(w, me); f = N.far(st, st.me); t0 = time.process_time()
    if kind == "none":
        got = N.winning(st, 4000); return kind, f, 0, time.process_time() - t0, len(O.moves(st))
    return kind, f, need(st), 0, 0
if __name__ == "__main__":
    games = {}
    for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
    jobs = []
    for l in open(A[2]):
        r = json.loads(l)
        jobs.append(("sure" if r["sure"] else "none", games[r["seed"]], r["i"]))
        if r.get("dead"): jobs.append(("dead", games[r["seed"]], r["i"]))
    with mp.Pool(int(A[3])) as p: res = p.map(one, jobs, 4)
    for k in ("sure", "dead"):
        v = [r for r in res if r[0] == k]; print(k, len(v), "found with", [(n, sum(0 < r[2] <= n for r in v)) for n in ROOMS], "never", sum(r[2] == 0 for r in v))
        print("  far", [round(pct([r[1] for r in v], q), 1) for q in (0, .1, .25, .5, .75, .9, .95, .98, .9999)])
        print("  hard ones (far, room)", sorted((round(r[1], 1), r[2]) for r in v if r[2] == 0 or r[2] > 800))
    v = [r for r in res if r[0] == "none"]; print("none", len(v), "far", [round(pct([r[1] for r in v], q), 1) for q in (.02, .05, .1, .25, .5, .75, .9)], "time", [round(pct([r[3] for r in v], q), 3) for q in (.25, .5, .75, .9, .99, .9999)])
