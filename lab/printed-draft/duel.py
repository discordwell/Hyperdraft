"""duel.py TREE BOTDIR OUT FIRST STEP SECONDS: TREE's Hard against BOTDIR's (package oldbot), each deal both ways round; ready decks. A line a match."""
import json, os, random, sys, time
tree, botdir, out, first, step, seconds = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7])
sys.path[:0] = [tree, botdir]; os.chdir(tree)
from src.engine import draft_core as D
from src.cards.cube.decks import DECKS
from src.ai.draft import registry
from src.ai.draft.player import Player as New
from oldbot.player import Player as Old
names = list(DECKS); t0 = time.time(); k = first
with open(out, "a") as f:
    while time.time() - t0 < seconds:
        r = random.Random(k); a, b = r.choice(names), r.choice(names)
        for new in (0, 1):
            g = D.new_game([registry.deck_list(a), registry.deck_list(b)], k)
            P = [None, None]; P[new] = New(new, "hard", random.Random(k)); P[1-new] = Old(1-new, "hard", random.Random(k))
            spent, n, bad = [0., 0.], [0, 0], 0
            while g.over is None and g.turn < 60:
                s = g.ask.seat; t = time.process_time(); m = P[s].move(g); spent[s != new] += time.process_time() - t; n[s != new] += 1
                if m not in D.moves(g) and g.ask.kind not in ("attack", "block"): bad += 1; m = D.moves(g)[-1]
                D.apply(g, m)
            f.write(json.dumps({"k": k, "decks": [a, b], "new": new, "won": g.over, "turn": g.turn, "spent": spent, "n": n, "bad": bad}) + "\n"); f.flush()
        k += step
