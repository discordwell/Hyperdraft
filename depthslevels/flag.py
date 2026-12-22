"""flag.py FILES: where Leviathan (or any Flagship) lies at the end of its own turns, and how the match went"""
import sys, json, collections, os; sys.path.insert(0, "~/wt/depths-levels"); sys.path.insert(1, "/tmp/depthslevels")
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.cards.depths.fleets import FLEETS
import variants
base = dict(FLEETS); at = collections.defaultdict(lambda: [0, 0]); n = 0
me, foe = os.environ.get("ME", "deep"), os.environ.get("FOE", "wolfpack")
for f in sys.argv[1:]:
    for r in map(json.loads, open(f)):
        if set(r["decks"]) != {me, foe}: continue
        FLEETS.clear(); FLEETS.update(base); [variants.lay(p) for p in r["variant"].split("+") if p not in ("nopack", "cp4", "served")]
        i = r["decks"].index(me); s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); seen = []
        for k, a, b, d, e in r["log"]:
            if k == "end" and s.active == i and s.turn in (3, 4, 5, 6): fl = s.flagship(i); seen.append((fl.depth, s.seen(fl)))
            C.do(s, Move(k, a, tuple(b), d, e))
        for x in set(seen): at[x][0] += r["winner"] == i; at[x][1] += 1
        n += 1
print(f"{me} v {foe}, {n} matches. Its Flagship ended one of its turns 3 to 6 at (depth, seen): won of so many"); [print("  ", C.DEPTH_NAMES[k[0]], "seen" if k[1] else "dark", f"{100*v[0]//v[1]} of {v[1]}") for k, v in sorted(at.items())]
