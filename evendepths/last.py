"""last.py WINNER FILES: how the last turn of its wins went: hull there was at its start, shots, cards played in it"""
import sys, json, collections; sys.path.insert(0, "~/wt/depths-balance"); sys.path.insert(1, "/tmp/evendepths")
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.cards.depths.fleets import FLEETS
import variants
W = sys.argv[1]; by = collections.defaultdict(list)
for r in (json.loads(l) for f in sys.argv[2:] for l in open(f)):
    if r["winner"] is None or r["decks"][r["winner"]] != W: continue
    if r["variant"] != "served" and not vars().get("laid"): variants.lay(r["variant"]); laid = 1
    s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); w = r["winner"]; at = None
    for k, a, b, d, e in r["log"]:
        if at is None or s.turn != at[0]: at = (s.turn, s.flagship(1 - w).left, [], 0, s.active)
        if k == "fire" and s.active == w: at = at[:3] + (at[3] + 1,) + at[4:]
        if k in ("launch", "play") and s.active == w: at[2].append(next(h.card.name for h in s.sides[w].hand if h.id == a))
        C.do(s, Move(k, a, tuple(b), d, e))
    by[r["decks"][1 - w]].append(at + (r["cause"],))
for foe, x in by.items():
    n = len(x); h = sorted(a[1] for a in x); c = collections.Counter(q for a in x for q in set(a[2]))
    print(f"{W} beats {foe} {n}x: hull at the start of the last turn: median {h[n//2]}, 12 or more {100*sum(v>=12 for v in h)//n}, 16 or more {100*sum(v>=16 for v in h)//n}, 20 or more {100*sum(v>=20 for v in h)//n}; shots {sum(a[3] for a in x)/n:.1f}; round median {sorted(a[0] for a in x)[n//2]/2}; played in it:", ", ".join(f"{k} {100*v//n}" for k, v in c.most_common(9)))
    for card in ("Wolf Admiral",) if W == "wolfpack" else ():
        y = [a[1] for a in x if card in a[2]]; z = [a[1] for a in x if card not in a[2]]
        print("     with", card, sorted(y), "\n     without", sorted(z))
