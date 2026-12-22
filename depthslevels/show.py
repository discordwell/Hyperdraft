"""show.py FILE PAIR N [START]: matches of a pairing in words, short"""
import sys, json, os
sys.path.insert(0, os.environ.get("TREE", "~/wt/depths-levels")); sys.path.insert(1, "/tmp/depthslevels")
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.cards.depths.fleets import FLEETS
import variants
f, pair, n = sys.argv[1], set(sys.argv[2].split("-")), int(sys.argv[3]); start = int(sys.argv[4]) if len(sys.argv) > 4 else 0
R = [r for r in map(json.loads, open(f)) if set(r["decks"]) == pair][start:start + n]
D = "SPMDC"; variants.lay(R[0]["variant"])
def boats(s, i):
    out = []
    for d in range(5):
        x = [f"{b.card.name}{'' if s.seen(b) else '~'} {s.power(b)}/{b.left}" for b in s.of(i) if b.depth == d and not b.is_flag]
        if x: out.append(f"{D[d]}: " + ", ".join(x))
    fl = s.flagship(i); return f"Flag {fl.left}{'' if s.seen(fl) else '~'}@{D[fl.depth]} T{s.sides[i].torpedoes} S{s.sides[i].sonar} hand[{', '.join(h.card.name for h in s.sides[i].hand)}] " + " | ".join(out)
for r in R:
    s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); s.events = []
    print(f"\n##### {r['decks'][0]} (first) v {r['decks'][1]}  seed {r['seed']}  won by {r['decks'][r['winner']]} on turn {r['turn']} ({r['cause']})")
    t = 0; line = []
    for m in [Move(k, a, tuple(b), d, e) for k, a, b, d, e in r["log"]]:
        if s.turn != t:
            if line: print("   " + "; ".join(line))
            line = []; t = s.turn; w = s.active
            print(f"-- turn {t} {r['decks'][w]}, light {D[s.light]}\n     me  {boats(s, w)}\n     foe {boats(s, 1 - w)}")
        name = lambda i: s.boats[i].card.name.split()[-1] + ("(F)" if s.boats[i].is_flag else "") if i in s.boats else next((h.card.name for x in s.sides for h in x.hand if h.id == i), i)
        hulls = [s.flagship(0).left, s.flagship(1).left]; before = {b.id: (b.card.name, b.left) for b in s.boats.values()}
        what = f"{m.kind.upper() if m.kind in ('guard','look') and s.shot else m.kind} {name(m.source) if m.source else ''}{'>' + ','.join(name(x) if isinstance(x, str) else D[x] for x in m.targets) if m.targets else ''}{'@' + D[m.depth] if m.depth is not None else ''}{' dark' if m.dark else ''}".replace("  ", " ")
        C.do(s, m); after = [max(0, s.flagship(0).left), max(0, s.flagship(1).left)]
        if m.kind != "end":
            lost = [f"-{v[0]}" for k, v in before.items() if k not in s.boats]
            what += (" [" + " ".join(lost) + "]" if lost else "") + "".join(f" {{{r['decks'][i]} {hulls[i]}->{after[i]}}}" for i in (0, 1) if after[i] != hulls[i])
        elif after != hulls: what += "".join(f" {{{r['decks'][i]} {hulls[i]}->{after[i]}}}" for i in (0, 1) if after[i] != hulls[i])
        line.append(what)
    if line: print("   " + "; ".join(line))
