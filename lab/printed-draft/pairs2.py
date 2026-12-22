"""pairs.py TREE OUT FIRST STEP MANY: Hard with itself under TREE on ready decks, deal by deal the same whatever the tree. A line a match."""
import json, os, random, sys
tree, out, first, step, many = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.cards.cube.decks import DECKS
from src.ai.draft import registry
from src.ai.draft.player import Player
names = list(DECKS); pairs = [(a, b) for a in names for b in names if a != b]; random.Random(5).shuffle(pairs)
with open(out, "w") as f:
    for k in range(first, first + step * many, step):
        if not {"WU"} & set(pairs[k % len(pairs)]): continue
        a, b = pairs[k % len(pairs)]
        g = D.new_game([registry.deck_list(a), registry.deck_list(b)], 7000 + k); P = [Player(s, "hard", random.Random(k * 2 + s), clock=lambda: 0.0) for s in (0, 1)]; bad = n = 0
        while g.over is None and g.turn < 60:
            m = P[g.ask.seat].move(g); n += 1
            if m not in D.moves(g) and g.ask.kind not in ("attack", "block"): bad += 1; m = D.moves(g)[-1]
            D.apply(g, m)
        f.write(json.dumps({"k": k, "decks": [a, b], "won": g.over, "turn": g.turn, "n": n, "bad": bad}) + "\n"); f.flush()
