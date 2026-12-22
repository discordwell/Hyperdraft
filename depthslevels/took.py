"""took.py TREE LEVEL FILES: of the turns LEVEL's bot began with a win that nothing could stop (win.py, 6000 positions), how many it won in that turn"""
import sys, json, collections; sys.path[0] = f"/tmp/depthslevels/{sys.argv[1]}"
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.ai.depths.win import Win
from src.cards.depths.fleets import FLEETS
had = collections.Counter(); took = collections.Counter(); turns = 0
for f in sys.argv[3:]:
    for r in map(json.loads, open(f)):
        if "levels" in r: continue
        s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); turn = 0; open_ = None
        for k, a, b, d, e in r["log"]:
            if s.turn != turn:
                if open_ is not None: open_ = None
                turn = s.turn
                if r["by"][s.active].split(",")[0] == sys.argv[2]:
                    turns += 1
                    if Win(s).found(s, 6000, lambda: False): open_ = r["decks"][s.active]; had[open_] += 1
            C.do(s, Move(k, a, tuple(b), d, e))
            if s.winner is not None and open_ is not None: took[open_] += 1
print(f"{sys.argv[2]}: {turns} turns, {sum(had.values())} began with a sure win, taken {sum(took.values())};", dict(had), dict(took))
