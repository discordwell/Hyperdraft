"""volley.py TREE FILE NODES: turns of Regular's Wolfpack in matches it lost at whose start a sure win was there"""
import sys, json; sys.path[0] = f"/tmp/depthslevels/{sys.argv[1]}"
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.ai.depths.win import Win, END
from src.cards.depths.fleets import FLEETS
n = m = lost = had = 0; shown = 0; by = {}
for r in map(json.loads, open(sys.argv[2])):
    if "wolfpack" not in r["decks"]: continue
    me = r["decks"].index("wolfpack"); s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); turn = 0; any_ = False
    for k, a, b, d, e in r["log"]:
        if s.turn != turn and s.active == me and s.shot is None:
            turn = s.turn; w = Win(s); n += 1
            if w.found(s, int(sys.argv[3]), lambda: False):
                m += 1; any_ = any_ or r["winner"] != me
                if r["winner"] != me:
                    z, line = s.copy(), []
                    while z.winner is None and len(line) < 14:
                        v = w.move(z)
                        if v is None: break
                        line.append(v); C.do(z, v)
                        while z.shot is not None and z.winner is None: C.do(z, Move("let") if Move("let") in C.moves(z) else C.moves(z)[0])
                    if z.winner == me and shown < 14 and len([v for v in line if v.kind == "fire"]) >= 4:
                        shown += 1; nm = lambda i: s.boats[i].card.name if i in s.boats else next((h.card.name for h in s.sides[me].hand if h.id == i), i)
                        print(f"\nseed {r['seed']} {r['decks']} turn {s.turn} light {s.light} nodes {int(sys.argv[3]) - w.left}: " + "; ".join(f"{v.kind} {nm(v.source) if v.source else ''}{'>' + ','.join(nm(t) if isinstance(t, str) else str(t) for t in v.targets) if v.targets else ''}{'@' + str(v.depth) if v.depth is not None else ''}" for v in line))
                        print("   purses", [(x.torpedoes, x.sonar) for x in s.sides], "hand", [[h.card.name for h in x.hand] for x in s.sides], "standing", [[h.card.name for h in x.standing] for x in s.sides], "cold", s.cold, "flares", s.flares)
                        print("   boats", [(b.side, b.id if b.is_flag else b.card.name, b.depth, b.left, ("seen " if b.found else "dark ") + ("" if b.known else "shape ") + ("" if b.loaded else "spent ") + (f"extra {b.extra}" if b.extra else "")) for b in s.boats.values()])
        C.do(s, Move(k, a, tuple(b), d, e))
    if r["winner"] != me: lost += 1; had += any_
print(f"\n{n} turns of the Wolfpack, {m} began with a sure win; of {lost} matches it lost {had} had one it did not take")
