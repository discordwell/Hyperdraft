import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O, src.ai.minecraft.win as N
games = {}
for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
for l in open(A[2]):
    r = json.loads(l)
    if not r["sure"]: continue
    w, _ = list(replay(games[r["seed"]]))[r["i"]]; me = w.me; st = O.blind(w, me)
    N.T[:] = [-0.6, 0.0, 0.4, 0.5]
    if N.winning(st, 1500): continue
    a = N.winning(st, 3000); b = N.winning(st, 6000); c = N.winning(st, 20000)
    print("==", games[r["seed"]]["d"], r["seed"], r["i"], "hp", w.seats[1-me].hp, "oil", w.seats[1-me].oil, "hand", [w.names[z] for z in w.seats[me].hand], "mats", w.seats[me].mats, "| 3000", bool(a), "6000", bool(b), "20000", bool(c))
    c = st.copy(); fs = [round(N.far(c, me), 1)]; out = []
    for m in r["sure"]:
        m = tuple(m); out.append(P.act_id(m) + (f"({c.names.get(m[1], '')})" if len(m) > 1 and isinstance(m[1], str) else "")); C.apply(c, m)
        if c.over is None: fs.append(round(N.far(c, me), 1))
    print("  ", out, "\n  ", fs)
