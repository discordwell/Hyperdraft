"""why.py FILE DECK OTHER   of the matches DECK lost and won: damage it took from inside its base and down each lane, when it woke, cards stuck in hand at the end, first body in the cave lane"""
import sys, os; sys.argv, A = ["x"], sys.argv
os.environ.setdefault("MCROOT", "~/wt/minecraft-balance")
from lab import *
mod(os.environ.get("MOD")); D, O = A[2], A[3]
stuck = {True: collections.Counter(), False: collections.Counter()}; N = collections.Counter(); inside = collections.Counter(); lane = collections.Counter(); turns = {True: [], False: []}; left = collections.Counter(); who = {True: collections.Counter(), False: collections.Counter()}
for r in rows([A[1]]):
    if set(r["d"]) != {D, O} or r["over"] not in (0, 1): continue
    i = r["d"].index(D); won = r["over"] == i; N[won] += 1; turns[won].append(r["turn"] + 1)
    w = C.new_world((DECKS[r["d"][0]], DECKS[r["d"][1]]), r["seed"]); w.log = None
    for acts in r["log"]:
        me = w.me
        for a in acts:
            a = tuple(a); hp = w.seats[i].hp; b = C.bed(w, i); bh = b.hp if b else 0; m = w.pieces.get(a[1]) if a[0] == "strike" else None; ln = m.lane if m else None; nm = m.card.name if m else a[0]; isin = m is not None and m.lane is None
            if a[0] in ("hit",): ln = a[1]
            C.apply(w, a)
            if me != i:
                b = C.bed(w, i); d = max(0, hp - w.seats[i].hp) + max(0, bh - (b.hp if b else 0)) if w.seats[i].hp <= hp else hp
                if d: inside[won, "inside" if isin else ("lane", ln) if ln is not None else "else"] += d; who[won][nm + (" inside" if isin else "")] += d
    for c in w.seats[i].hand: stuck[won][w.names[c]] += 1
for won in (False, True):
    n = N[won]; print("won" if won else "lost", n, "turns", sorted(turns[won])[n // 2], {str(k[1]): round(v / n, 1) for k, v in inside.items() if k[0] == won}); print("   left in hand a match:", ", ".join(f"{k} {v / n:.2f}" for k, v in stuck[won].most_common(8))); print("   damage by:", ", ".join(f"{k} {v / n:.1f}" for k, v in who[won].most_common(10)))
