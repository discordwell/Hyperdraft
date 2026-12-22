"""rec2.py TREE OUT A B seeds... : under TREE, Regular on deck A against Regular on deck B, saved at steps 40, 90, 140."""
import os, sys
tree, out, A, B = sys.argv[1:5]
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
for seed in map(int, sys.argv[5:]):
    m = Match(f"{seed:016x}", Setup("mtg", (A, B), None, "regular", seed), table_game("mtg"))
    for n in range(141):
        if not m.foe_step(): break
        if n in (40, 90, 140):
            f = Path(out)/f"{A[:5]}{seed}-{n}"; f.mkdir(parents=True, exist_ok=True); store.save(m, f)
            st=m.game.state; print(f, st.turn_number, sorted({o.name for o in st.objects.values() if o.zone.name in ("BATTLEFIELD",) and "LAND" not in str(o.characteristics.types)}), flush=True)
