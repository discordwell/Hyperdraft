"""again.py TREE DIR: each saved match goes on under TREE, by its moves and from its position."""
import os, sys, glob
tree, d = sys.argv[1:3]
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.match import Match, Stale
replay = Match.replay
def refused(*a, **k): raise Stale("changed")
for f in sorted(glob.glob(d+"/*/")):
    name = next(p for p in os.listdir(f)).split(".")[0]
    for how, r in (("moves", replay), ("position", refused)):
        Match.replay = r if how == "position" else classmethod(replay.__func__)
        try: got = store.load(name, Path(f))
        except Stale as why: print(os.path.basename(f[:-1]), how, "STALE", str(why)[:150], flush=True); continue
        m = got[0] if got else None
        if m is None: print(f, how, "NOTHING"); continue
        moves = len(m.log) if hasattr(m, "log") else "?"
        steps = 0
        board = m.board()
        while steps < 150 and m.foe_step(): steps += 1
        faults = [s.label for s in m.steps if s.kind == "fault"]
        print(os.path.basename(f[:-1]), how, "undo:", m.undo_refusal and m.undo_refusal[:30], "went on", steps, "ended", m.ended, "faults", faults, flush=True)
