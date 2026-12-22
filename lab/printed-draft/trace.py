"""trace.py TREE K OUT: pairs.py's match K under TREE, every question and answer in words."""
import json, os, random, sys
tree, k, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.cards.cube.decks import DECKS
from src.ai.draft import registry
from src.ai.draft.player import Player
names = list(DECKS); pairs = [(a, b) for a in names for b in names if a != b]; random.Random(5).shuffle(pairs)
a, b = pairs[k % len(pairs)]; g = D.new_game([registry.deck_list(a), registry.deck_list(b)], 7000 + k); P = [Player(s, "hard", random.Random(k * 2 + s), clock=lambda: 0.0) for s in (0, 1)]
nm = lambda x: g.obj[x].card.name if isinstance(x, str) and x in g.obj else [nm(y) for y in x] if isinstance(x, tuple) else x
with open(out, "w") as f:
    while g.over is None and g.turn < 60:
        q = g.ask; m = P[q.seat].move(g)
        f.write(f"T{g.turn} {[a,b][q.seat]} {g.step} {g.life} {q.kind} {q.window} {q.prompt} | {[nm(x) for x in m]}\n")
        if m not in D.moves(g) and q.kind not in ("attack", "block"): m = D.moves(g)[-1]
        D.apply(g, m)
    f.write(f"won {[a,b][g.over]}\n")
