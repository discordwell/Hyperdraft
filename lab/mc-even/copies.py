"""copies.py N   how many positions Hard looks at in a turn when nothing stops it (plain Python, no clock)"""
import sys, os, random; sys.argv, A = ["x"], sys.argv
os.environ["MCROOT"] = "~/wt/minecraft-balance"
from lab import *
n = [0]; real = C.World.copy
def copy(self): n[0] += 1; return real(self)
C.World.copy = copy; got = []; rng = random.Random(3); recs = rows(["h0"]); rng.shuffle(recs)
for r in recs[:int(A[1])]:
    w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None; stop = rng.randrange(len(r["log"]))
    for acts in r["log"][:stop]:
        for a in acts: C.apply(w, tuple(a))
    n[0] = 0; t = time.process_time(); B.plan(w, w.me, B.LEVELS["hard"], random.Random(1)); got.append((n[0], round(time.process_time() - t, 2), r["think"][stop]))
got.sort(); print(got); print("mean copies", sum(g[0] for g in got) / len(got), "copies a CPU second compiled", round(sum(g[0] for g in got) / sum(g[2] for g in got)))
