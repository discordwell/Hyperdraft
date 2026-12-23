"""nodes.py FIRST COUNT   Depths, ordinary matches of Regular v Hard and Hard v Hard, not compiled: for every search for a sure win, the
positions looked into and the positions copied for them."""
import json, os, sys, time
sys.path.insert(0, os.getcwd())
from src.ai.depths import registry as r, win
from src.engine import depths_core as core
from src.ai.depths.port import PORT
from src.ai.core.uncollected import uncollected
n = [0]
copy = core.Sea.copy
def counted(self):
    n[0] += 1
    return copy(self)
core.Sea.copy = counted
found, got = win.Win.found, []
def watched(self, sea, nodes, late):
    before = n[0]
    yes = found(self, sea, nodes, late)
    got.append((nodes, nodes - self.left, n[0] - before, self.open, bool(yes)))
    return yes
win.Win.found = watched
for k in range(int(sys.argv[1]), int(sys.argv[1]) + int(sys.argv[2])):
    pairs = r.pairings(); a, b = pairs[k % len(pairs)]
    seats = ("regular", "hard") if k % 2 else ("hard", "hard")
    m = r.build_match(800_000 + k, a, b, r.BOTS[seats[0]](k, a), r.BOTS[seats[1]](k + 1, b))
    got.clear(); t = time.process_time()
    while (d := PORT.decision(m.game)) is not None and m.game.sea.turn < 60:
        with uncollected():
            action = m.bots[d.seat].decide(m.game, d, PORT)
        PORT.apply(m.game, action)
    print(json.dumps({"k": k, "decks": [a, b], "s": round(time.process_time() - t), "searches": got}), flush=True)
