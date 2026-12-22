"""rec.py TREE OUT seeds...: under TREE, ready decks against each other at Regular, saved every 12 steps."""
import os, sys
tree, out = sys.argv[1], sys.argv[2]
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
G = table_game("draft")
print([d for d in dir(G) if not d.startswith("_")])
decks = [d.id if hasattr(d,"id") else d for d in G.decks()] if callable(getattr(G,"decks",None)) else list(getattr(G,"decks"))
print(decks)
for seed in map(int, sys.argv[3:]):
    m = Match(f"{seed:016x}", Setup("draft", (decks[seed % len(decks)], decks[(seed*3+1) % len(decks)]), None, "regular", seed), G)
    n = 0
    while m.foe_step():
        n += 1
        if n % 12 == 0 and n <= 60:
            f = Path(out)/f"{seed}-{n}"; f.mkdir(parents=True, exist_ok=True); store.save(m, f)
    print(seed, "steps", n, "ended", m.ended, flush=True)
