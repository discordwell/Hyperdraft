"""watch.py a b seed A B : a match in words; players as in lab.py"""
import sys, os; sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import random, src.cards.minecraft.world as W, src.engine.minecraft_core as C
from src.ai.minecraft.port import label, materials
from lab import player
a, b, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]); ps = [player(sys.argv[4]), player(sys.argv[5])]; rng = random.Random(seed)
w = C.new_world((W.DECKS[a], W.DECKS[b]), seed); w.log = None
while w.over is None and w.turn < 80:
    me = w.me; s = w.seats[me]
    print(f"\n--- {w.turn} {'NIGHT' if C.night(w) else 'day'} {[a,b][me]}(p{me+1}) hp {s.hp} v {w.seats[1-me].hp} oil {s.oil} v {w.seats[1-me].oil} | {materials(s.mats)} | hand: {', '.join(w.names[c] for c in s.hand)}")
    for i in (0, 1): print("     ", [a, b][i][:6], "|".join(",".join(f"{x.card.name} {C.power(w,x)}/{x.hp}{'z' if x.tired else ''}" for x in C.mobs(w, i, l)) or "-" for l in range(3)), " depth", *w.seats[i].depth, " base", ",".join(f"{q}:{w.pieces[p].card.name}/{w.pieces[p].hp}{'!' if w.pieces[p].owner != i else ''}" for q, p in enumerate(w.grid[i]) if p), f"torch {w.torch}" if i == 0 else "")
    turn = w.turn
    for act in ps[me][0].plan(w, me, ps[me][1], rng):
        if act not in C.legal(w): print("   ??", act); break
        c = w.copy(); C.apply(c, act); print("  ", label(w, act, c)); C.apply(w, act)
        if w.over is not None or w.turn != turn: break
print("winner", None if w.over is None else [a, b][w.over] if w.over < 2 else "draw", w.cause)
