import sys; sys.path.insert(0, "/tmp/mcm")
import blunder as X, judge as J, pickle, random
C = X.C
old, new = J.load("/tmp/mcm/bot_old.py:finals=0"), J.load("/tmp/mcm/bot_c.py:finals=0")
out = []
for f in sys.argv[1].split(","):
    for (d, seed, lost, w, cause, best, line) in pickle.load(open(f, "rb")):
        if best < .75: continue
        def go(b): return [X.lives(X.B, w, lost, b[0].plan(w, lost, b[1], random.Random(k)), [seed * 1000 + i for i in range(8)]) or 0 for k in range(4)]
        a, b = go(old), go(new)
        if max(a) <= .3 and min(b) >= .9: out.append((len(w.pieces) + len(w.seats[lost].hand), d, seed, lost, w, a, b))
out.sort(key=lambda t: t[0])
print(len(out))
for n, d, seed, lost, w, a, b in out[:3]:
    print("\n==", d, seed, "lost", lost, a, b, "turn", w.turn, "shift", w.shift, "fog", w.fog, "rush", w.rush, "torch", w.torch)
    for i in (lost, 1 - lost):
        s = w.seats[i]; print("  seat", "me" if i == lost else "foe", "hp", s.hp, "oil", s.oil, "mats", s.mats, "hand", [w.names[c] for c in s.hand], "gear", [g and w.names[g] for g in s.gear], "out", s.out, "depth", s.depth, "mined", s.mined, "acted", s.acted, "deaths", s.deaths)
    for p in w.pieces.values(): print("   ", "ME " if p.owner == lost else "FOE", p.card.name, p.atk, p.hp, p.top, "lane", p.lane, "sq", p.sq, "tired" if p.tired else "", "fresh" if p.fresh else "", "pump", p.pump)
