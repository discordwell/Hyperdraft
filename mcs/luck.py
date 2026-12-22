import sys; sys.argv, A = ["x"], sys.argv
from lab import *
games = {}
for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
by = {}
for l in open(A[2]): r = json.loads(l); by.setdefault(r["seed"], []).append(r)
def one(s):
    out = []; ts = list(replay(games[s]))
    for r in by[s]:
        if r["sure"]: continue
        w, acts = ts[r["i"]]; me = w.me; root = w.copy(); C.deal_hidden(root, me, random.Random(s)); d = B._lines(root, me, 12, float)
        if d[0][2].over == me:
            said = []; c = root.copy()
            for a in d[0][1]: said.append(P.act_id(a) + ":" + c.names.get(a[1], "") if len(a) > 1 and isinstance(a[1], str) else P.act_id(a)); C.apply(c, a)
            out.append((s, r["i"], said, r["won"], [w.names[q] for q in w.seats[me].hand]))
    return out
if __name__ == "__main__":
    with mp.Pool(3) as p: v = [q for o in p.map(one, by, 2) for q in o]
    print(len(v)); [print(q) for q in v[:12]]
