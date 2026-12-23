"""stuck.py DECK run[=mod] ...   out of the logs of lab.py play: on how many of DECK's turns no card in hand can be played, and how much of that is light alone;
what came of the Lost Soul; and the deck's share by pairing. Every match is played over by its acts."""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
served = {d: list(v) for d, v in DECKS.items()}; printed = dict(C.CARDS); D = A[1]
def fresh(m):
    for d in served: DECKS[d][:] = served[d]
    C.CARDS.clear(); C.CARDS.update(printed); mod(None if m in ("-", "") else f"/tmp/m2l/mods/{m}.py")
def plays(w): return any(a[0] == "play" for a in C.legal(w))
def light_only(w, me):
    for c in w.seats[me].hand:
        spec = w.card(c)
        if spec.mob and C.affords(w.seats[me], spec.cost) and not C.places(w, me, spec) and any(C.room(w, me, n) for n in range(3)): return True
    return False
def after(w, acts):
    f = w.copy()
    for a in acts:
        if a not in C.legal(f): return None
        C.apply(f, a)
        if f.over is not None or f.ask: return None
    return f
def look(w, me):
    if not w.seats[me].hand: return None
    if plays(w): return (0, 0, 0)
    lt = light_only(w, me); works = [a for a in C.legal(w) if a[0] == "work"]; base = w.copy()
    for a in works:
        if a in C.legal(base): C.apply(base, a)
    digs = [base] + [f for b in (base, w) for n in range(3) for f in [after(b, [("mine", n)])] if f]
    dug = any(plays(f) for f in digs)
    return (int(lt), int(not dug), int(not dug and any(light_only(f, me) for f in digs)))
def one(run, m):
    fresh(m); T = collections.defaultdict(list); two = []; n = 0; soul = collections.Counter(); out = collections.Counter(); pr = collections.defaultdict(list)
    for r in rows([run]):
        if D not in r["d"]: continue
        n += 1; i = r["d"].index(D); pr[r["d"][1 - i]].append(score(r, i)); mine = 0
        w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None
        for acts in r["log"]:
            if w.me == i:
                x = look(w, i)
                if x: T[w.turn < 6].append(x); mine += x[2]
            for a in acts:
                a = tuple(a); 
                if w.me == i and a[0] in ("hit", "strike") and a[-1] == "torch": out["struck out"] += 1
                if w.me == i and a[0] == "play" and w.names[a[1]] == "Lost Soul":
                    soul["in the other base" if a[2][0] == "f" else "puts a torch out" if w.torch[int(a[2][4:])] else "lit, no torch" if C.lane_lit(w, int(a[2][4:])) else "in the dark"] += 1
                C.apply(w, a)
        two.append(mine >= 2)
    pc = lambda v, k: f"{100 * sum(x[k] for x in v) / max(1, len(v)):4.1f}"
    print(f"{run} ({m or 'served'}): {n} matches of {D}, won {100 * sum(sum(v) for v in pr.values()) / max(1, n):.0f}  |  " + "  ".join(f"{k} {100 * sum(v) / len(v):.0f}/{len(v)}" for k, v in pr.items()))
    print(f"   light alone, even after mining: turns 1-6 {pc(T[True], 2)} of {len(T[True])}, 7 on {pc(T[False], 2)} of {len(T[False])}; nothing at all after mining {pc(T[True], 1)} / {pc(T[False], 1)}; two or more such turns {100 * sum(two) / max(1, n):.0f}% of matches")
    print(f"   Lost Soul played: " + ", ".join(f"{k} {v / n:.2f}" for k, v in soul.items()) + f" a match; torches struck out {out['struck out'] / max(1, n):.2f}")
for a in A[2:]: one(*(a.split("=") + [""])[:2])
