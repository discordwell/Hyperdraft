"""read.py FILE a-b N [WINNER]   N matches in words: every turn's acts, then the state"""
import sys, os; sys.argv, A = ["x"], sys.argv
os.environ.setdefault("MCROOT", "~/wt/minecraft-balance")
from lab import *
mod(os.environ.get("MOD"))
p = pair(A[2].split("-")); win = A[4] if len(A) > 4 else None; n = 0
for r in rows([A[1]]):
    if pair(r["d"]) != p or r["over"] not in (0, 1) or win and r["d"][r["over"]] != win: continue
    n += 1
    if n > int(A[3]): break
    print(f"\n=== seed {r['seed']} {r['d'][0]} (first) v {r['d'][1]}: {r['d'][r['over']]} wins, {r['cause']}, turn {r['turn'] + 1}")
    w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None
    for acts in r["log"]:
        me, dark, t = w.me, C.night(w), w.turn; said = []
        for a in acts:
            a = tuple(a); nm = lambda x: w.names.get(x, x) if isinstance(x, str) else x
            if a[0] != "end": said.append(" ".join(str(nm(x)) for x in a))
            C.apply(w, a)
        s = w.seats; short = lambda i: "/".join(",".join(f"{m.card.name}{C.power(w, m)}:{m.hp}" for m in C.mobs(w, i, n)) or "-" for n in range(3))
        inn = lambda i: ",".join(m.card.name for m in C.mobs(w, i) if m.lane is None)
        base = lambda i: ",".join(w.pieces[q].card.name[:9] + f"{w.pieces[q].hp}@{k}" for k, q in enumerate(w.grid[i]) if q and w.pieces[q].owner == i)
        print(f"{t + 1:2d}{'N' if dark else 'd'} {r['d'][me][:5]:5s}: {'; '.join(said)}\n      " + " | ".join(f"{r['d'][i][:5]} hp {s[i].hp} oil {s[i].oil} mats {tuple(s[i].mats)} hand {len(s[i].hand)} lanes {short(i)} inside [{inn(i)}] base [{base(i)}]" for i in (0, 1)))
