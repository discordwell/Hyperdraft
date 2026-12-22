"""timing.py GAMES PROCS N   the same turns by every variant in turn, in one process: seconds of work a turn"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
from dataclasses import replace
import src.ai.minecraft.oldbot as OLD
V = {"old": None, "6000/600": (6000, 600), "6000/300": (6000, 300), "3000/300": (3000, 300), "6000/200": (6000, 200)}
def one(a):
    x, i = a; w, _ = list(replay(x))[i]; out = {}; names = list(V); random.Random(i).shuffle(names)
    for n in names:
        b = Lab("hard", 5, mod=B if V[n] else OLD)
        if V[n]: b.level = replace(b.level, wins=V[n][0], dies=V[n][1])
        out[n] = turn(b, w.copy())[1]
    return out
if __name__ == "__main__":
    xs = [json.loads(l) for l in open(A[1])]; jobs = [(x, i) for x in xs for i in range(len(x["log"]))]
    random.Random(4).shuffle(jobs); jobs = jobs[:int(A[3])]
    with mp.Pool(int(A[2])) as p: r = p.map(one, jobs, 1)
    for n in V:
        t = [q[n] for q in r]; print(n, "median", round(pct(t, .5), 2), "mean", round(sum(t) / len(t), 2), "p90", round(pct(t, .9), 2), "p99", round(pct(t, .99), 2), "slowest", round(max(t), 2), flush=True)
