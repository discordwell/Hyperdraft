"""count.py GAMES.jsonl PROCS OUT.jsonl [max matches]   for every turn: was a win sure at its start and was it taken; was its end a sure loss in plain sight, and could that be helped"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O
LOOK = 100000
def win(w, seat, room=LOOK):
    """Does ``seat``, to move, win this turn for sure by what it sees? (line, tried, all seen, hope)"""
    st = O.blind(w, seat)
    return (*O.sure(st, seat, room), round(O.hope(st, seat), 2))
def holds(st, seat, line):
    """Whether this very line wins from here too."""
    c = st.copy()
    for a in line:
        if a not in C.legal(c): return False
        C.apply(c, a)
        if c.over is not None: return c.over == seat
    return False
def escapes(w, seat, kill, was, most=300, wide=60):
    """Another way to play this turn after which no win in plain sight is found. (line, how many were looked at, all seen).
    ``kill``: how they win as it was played; ``was``: the key of that end, which is no way out by itself."""
    st = O.blind(w, seat); foe = 1 - seat
    n, met, kills = 0, {was}, [kill]
    for v, line, end in B._lines(st, seat, wide, lambda: 0.0):
        c = end.copy(); C.apply(c, ("end",))
        if c.over == seat: return line, n, True
        if c.over is not None: continue
        k = O.key(c)
        if k in met or any(a[0] == "play" and a[1][0] == "?" for a in line): continue
        met.add(k); n += 1
        if n > most: break
        b = O.blind(c, foe)
        if any(holds(b, foe, x) for x in kills): continue
        x, _, full = O.sure(b, foe, 4000)
        if x is None and not full: x, _, full = O.sure(b, foe, LOOK)
        if x is None: return line, n, full
        kills.insert(0, x); kills = kills[:12]
    return None, n, True
def look(x):
    rows = []; turns = list(replay(x)); worlds = [w for w, _ in turns]
    for i, (w, acts) in enumerate(turns):
        me = w.me; r = dict(d=x["d"], seed=x["seed"], i=i, me=me)
        won = i == len(turns) - 1 and x["over"] == me
        line, tried, full, h = win(w, me)
        r.update(sure=line, tried=tried, full=full, hope=h, won=won)
        if i + 1 < len(turns):
            after = worlds[i + 1]
            l2, t2, f2, h2 = win(after, 1 - me)
            r.update(dead=l2, dtried=t2, dfull=f2, dhope=h2)
            if l2 is not None and line is None:
                r["escape"], r["looked"], r["sound"] = escapes(w, me, l2, O.key(O.blind(after, 1 - me)))
                r["lost_next"] = i + 1 == len(turns) - 1 and x["over"] == 1 - me
        rows.append(r)
    return rows
if __name__ == "__main__":
    xs = [json.loads(l) for l in open(A[1])]; xs = xs[:int(A[4])] if len(A) > 4 else xs; rows = []; t0 = time.time()
    with mp.Pool(int(A[2]), maxtasksperchild=10) as p, open(A[3], "w") as f:
        for r in p.imap_unordered(look, xs):
            rows += r
            for q in r: f.write(json.dumps(q) + "\n")
            f.flush()
    s = [r for r in rows if r["sure"]]; d = [r for r in rows if r.get("dead") and not r["sure"]]; e = [r for r in d if r["escape"]]
    print(len(xs), "matches", len(rows), "turns", round(time.time() - t0), "s")
    print("sure win at the start:", len(s), "taken", sum(r["won"] for r in s), "| by length", sorted((n, sum(r["won"] for r in s if len(r["sure"]) == n), sum(1 for r in s if len(r["sure"]) == n)) for n in {len(r["sure"]) for r in s}))
    print("won without a sure win seen", sum(r["won"] and not r["sure"] for r in rows), "| not searched to the end", sum(not r["sure"] and not r["full"] for r in rows), "of the ends", sum(r.get("dfull") is False and not r["dead"] for r in rows))
    print("lowest hope with a win", sorted(r["hope"] for r in s)[:8])
    print("ended dead in plain sight:", len(d), "with a way out", len(e), "of them sound", sum(r["sound"] for r in e), "| lost to it at once", sum(r["lost_next"] for r in e), "| turns with a next one", sum("dead" in r for r in rows))
