"""again.py TREE DIR: each saved match goes on under TREE, by its moves and from its position, to its end."""
import os, sys, glob, random, collections, json
tree, d = sys.argv[1:3]
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.match import Match, Stale
replay = Match.replay
def refused(*a, **k): raise Stale("changed")
T = collections.Counter()
for f in sorted(glob.glob(d+"/*/")):
    name = next(p for p in os.listdir(f)).split(".")[0]
    for how in ("moves", "position"):
        Match.replay = refused if how == "position" else classmethod(replay.__func__)
        got = store.load(name, Path(f)); m = got[0] if got else None
        if m is None: print(f, how, "NOTHING"); T[how, "nothing"] += 1; continue
        T[how, "loaded"] += 1; T[how, "stood" if m.undo_refusal and "chang" in m.undo_refusal.lower() else "as it was"] += 1
        r = random.Random(3); n = 0
        while m.ended is None and n < 900:
            n += 1
            if m.bot_to_move: m.foe_step(); continue
            mv = [a for a in m.legal() if not a.disabled_reason and a.kind != "hold"]
            why = m.act(r.choice(mv).id)
            if why: T[how, "refused"] += 1; print(f, how, "refused", why); break
        T[how, "ended"] += m.ended is not None
        for s in m.steps:
            if s.kind == "fault": print(f, how, "FAULT", s.label); T[how, "fault"] += 1
print(dict(T))
