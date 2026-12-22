import sys; sys.path.insert(0, "/tmp/mcm")
import blunder as X, judge as J, pickle, random
from dataclasses import replace
C = X.C
m, lv = J.load(sys.argv[3])
for f in sys.argv[1].split(","):
    for (d, seed, lost, w, cause, best, line) in pickle.load(open(f, "rb")):
        if best < .75: continue
        l = m.plan(w, lost, lv, random.Random(seed)); v = X.lives(X.B, w, lost, l, [seed * 1000 + i for i in range(8)]) or 0
        if v >= .7: continue
        nm = lambda a: tuple(w.names.get(x, x) if isinstance(x, str) else x for x in a)
        s, e = w.seats[lost], w.seats[1 - lost]
        print("\n==", d, "lost", lost, cause, "hp", s.hp, "bed", bool(C.bed(w, lost)), "oil", s.oil, "| foe hp", e.hp, "gear", [w.names[g] for g in e.gear if g], "out", e.out, "hand", [w.names[c] for c in s.hand], "mats", s.mats, "night", C.night(w))
        for p in w.pieces.values(): print("   ", "mine " if p.owner == lost else "their", p.card.name, p.atk, p.hp, "lane", p.lane, "sq", p.sq, "tired" if p.tired else "")
        print("  plan", round(v, 2), [nm(a) for a in l]); print("  wide", best, [nm(a) for a in line])
