"""danger.py GAMES COUNT PROCS OUT   adds "pass": does the side die in plain sight if it does nothing at all this turn?"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
from count import win
def one(a):
    x, rs = a; ts = list(replay(x))
    for r in rs:
        w = ts[r["i"]][0]; me = w.me; r["passing"] = False
        if r["sure"]: continue
        c = w.copy(); C.apply(c, ("end",))
        if c.over is None: r["passing"] = win(c, me, 30000)[0] is not None
    return rs
if __name__ == "__main__":
    games = {}; by = {}
    for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
    for l in open(A[2]): r = json.loads(l); by.setdefault(r["seed"], []).append(r)
    with mp.Pool(int(A[3])) as p, open(A[4], "w") as f:
        rows = [r for rs in p.imap_unordered(one, [(games[s], rs) for s, rs in by.items()]) for r in rs]
        for r in rows: f.write(json.dumps(r) + "\n")
    d = [r for r in rows if not r["sure"] and "dead" in r]
    stood = [r for r in d if r["dead"] and r.get("escape")]; ok = [r for r in d if r["passing"] and not r["dead"]]
    print("turns", len(rows), "| would die by doing nothing", sum(r["passing"] for r in d), "| of them stopped", len(ok), "| ended dead with a way out", len(stood), "of them already in danger", sum(r["passing"] for r in stood))
    print("danger that could be met:", len(ok) + len(stood), "met", len(ok))
