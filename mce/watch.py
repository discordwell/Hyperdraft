"""watch.py FILE A-B N [FROM]   matches of a pairing told in short words (MOD as in lab: env MOD)"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
from src.ai.minecraft.port import label, materials
mod(os.environ.get("MOD")); pair = set(A[2].split("-")); n, fr = int(A[3]), int(A[4]) if len(A) > 4 else 0
SH = lambda s: s.split(",")[0].replace("The ", "")
for r in [r for r in rows([A[1]]) if set(r["d"]) == pair][fr:fr + n]:
    w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None; nm = r["d"]
    print(f"\n######## {nm[0]} (first) v {nm[1]}, seed {r['seed']}: {nm[r['over']] if r['over'] in (0, 1) else 'nobody'} wins, {r['cause']}, {r['turn']} half-turns")
    for acts in r["log"]:
        me = w.me; s, f = w.seats[me], w.seats[1 - me]
        lane = lambda i: "|".join(",".join(f"{SH(x.card.name)} {C.power(w, x)}/{x.hp}" for x in C.mobs(w, i, l)) or "-" for l in range(3))
        base = lambda i: ",".join(f"{q}:{SH(w.pieces[p].card.name)}/{w.pieces[p].hp}{'!' if w.pieces[p].owner != i else ''}" for q, p in enumerate(w.grid[i]) if p)
        print(f"-- {w.turn} {'N' if C.night(w) else 'd'} {nm[me].upper()} hp {s.hp} v {f.hp}{' oil %d v %d' % (s.oil, f.oil) if s.oil + f.oil else ''} mats {tuple(s.mats)} hand {', '.join(SH(w.names[c]) for c in s.hand)}\n     mine {lane(me)} [{base(me)}]  theirs {lane(1 - me)} [{base(1 - me)}]")
        out = []
        for a in acts:
            a = tuple(a); c = w.copy(); c.log = None; C.apply(c, a); out.append(label(w, a, c) if a[0] != "end" else "end"); C.apply(w, a)
        print("     > " + "; ".join(out))
    print("   hp at end", r["hp"][-1])
