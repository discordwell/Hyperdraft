"""open.py DECK [FOE] FILES: share won with a card among the first cards (hand at its first turn) against without; no length of match in it"""
import sys, json, collections, os; sys.path.insert(0, "~/wt/depths-levels"); sys.path.insert(1, "/tmp/depthslevels")
from src.engine import depths_core as C
from src.cards.depths.fleets import FLEETS
import variants, copy
base = dict(FLEETS); d = sys.argv[1]; foe = sys.argv[2] if sys.argv[2] in FLEETS else None; T = int(os.environ.get("TURNS", 1))
n = collections.Counter(); w = collections.Counter(); N = W = 0
for f in sys.argv[2:]:
    if f in base: continue
    for r in map(json.loads, open(f)):
        if r["winner"] is None or d not in r["decks"] or foe and foe not in r["decks"]: continue
        FLEETS.clear(); FLEETS.update(base)
        if r["variant"] != "served":
            for p in r["variant"].split("+"):
                if p != "nopack": variants.lay(p)
        i = r["decks"].index(d); s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); won = r["winner"] == i; N += 1; W += won
        side = s.sides[i]; got = [h.card.name for h in side.hand] + [h.card.name for h in reversed(side.library)][:T - (i == 0)]
        for c in set(got): n[c] += 1; w[c] += won
print(f"{d}{' v ' + foe if foe else ''}: {100*W/N:.0f} of {N}; card in the first {4 + T} or so: matches, share with / without")
for c in sorted(n, key=lambda c: (W - w[c]) / max(1, N - n[c]) - w[c] / n[c]): print(f"   {c:22} {n[c]:4}  {100*w[c]/n[c]:3.0f}/{100*(W-w[c])/max(1,N-n[c]):3.0f}  {100*w[c]/n[c] - 100*(W-w[c])/max(1,N-n[c]):+.0f} (+-{100*(1/n[c]+1/(N-n[c]))**.5:.0f})")
