"""rec.py TREE OUT seeds... : under TREE, Regular with itself on Golgari, saved whenever an Annex has just moved."""
import os, sys
tree, out = sys.argv[1], sys.argv[2]
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
G="golgari_midrange_netdeck"
for seed in map(int, sys.argv[3:]):
    m = Match(f"{seed:016x}", Setup("mtg", (G, G), None, "regular", seed), table_game("mtg"))
    saves, last = 0, None
    for n in range(400):
        if not m.foe_step(): break
        st = m.game.state
        at = tuple(sorted((o.id, o.zone.name, tuple(getattr(o.state,"unlocked_doors",None) or ())) for o in st.objects.values() if o.name=="Unholy Annex" and o.zone.name in ("STACK","BATTLEFIELD")))
        if at and at != last:
            f = Path(out)/f"{seed}-{saves}"; f.mkdir(parents=True, exist_ok=True)
            store.save(m, f); saves += 1
            print(seed, n, at, flush=True)
        last = at
        if saves > 3: break
