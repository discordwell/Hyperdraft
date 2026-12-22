"""show.py GAMES.jsonl COUNT.jsonl sure|dead|escape N [skip]   positions in words"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O
games = {}
for l in open(A[1]): x = json.loads(l); games[x["seed"]] = x
def say(w, acts, seat):
    out = []; w = w.copy()
    for a in acts:
        a = tuple(a)
        if a not in C.legal(w, every=True): out.append("NOT LEGAL " + str(a)); break
        c = w.copy(); c.log = []; C.apply(c, a)
        out.append(P.label(w, a, c, seat)); w = c
    return out, w
def board(w, me):
    s, f = w.seats[me], w.seats[1 - me]
    print(f"  turn {w.turn} {'night' if C.night(w) else 'day'} fog {w.fog} torches {w.torch} | me hp {s.hp} oil {s.oil} mats {s.mats} gear {[w.names[g] for g in s.gear if g]} hand {[w.names[c] for c in s.hand]} out {s.out} depth {s.depth}")
    print(f"  foe hp {f.hp} oil {f.oil} mats {f.mats} gear {[w.names[g] for g in f.gear if g]} hand {len(f.hand)} seen {[w.names[c] for c in f.shown if c in f.hand]} out {f.out}")
    for o, n in ((me, "mine"), (1 - me, "foe")):
        print("  " + n + ":", ", ".join(f"{p.card.name} {C.power(w,p)}/{p.hp} {('lane%d' % p.lane) if p.lane is not None else ('in%d' if p.card.mob else 'sq%d') % p.sq}{' tired' if p.tired else ''}{' fresh' if p.fresh else ''}{' frozen' if p.frozen else ''}" for p in w.pieces.values() if p.owner == o))
n = 0; skip = int(A[5]) if len(A) > 5 else 0
for l in open(A[2]):
    r = json.loads(l)
    ok = r["sure"] and not r["won"] if A[3] == "sure" else r.get("dead") and not r["sure"] and (r.get("escape") if A[3] == "escape" else True)
    if not ok: continue
    n += 1
    if n <= skip: continue
    if n > skip + int(A[4]): break
    x = games[r["seed"]]; ts = list(replay(x)); w, acts = ts[r["i"]]; me = r["me"]
    print("=====", x["d"], "seed", r["seed"], "turn", r["i"], "seat", me, "hope", r["hope"], r.get("dhope")); board(w, me)
    said, end = say(w, acts, me); print("  DID:", *said, sep="\n     ")
    if A[3] == "sure": print("  SURE:", *say(w, r["sure"], me)[0], sep="\n     ")
    else:
        board(end, me); print("  THEN THEY:", *say(end, r["dead"], me)[0], sep="\n     ")
        if r.get("escape"): print("  WAY OUT:", *say(w, r["escape"], me)[0], sep="\n     ")
