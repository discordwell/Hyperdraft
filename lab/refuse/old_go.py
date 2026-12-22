import sys, logging; sys.path.insert(0, ".")
from pathlib import Path
from src.table import store
logging.basicConfig(level=logging.INFO)
for p in sorted(Path("/tmp/refuse-kept2").glob("*.json")):
    got = store.load(p.stem, Path("/tmp/refuse-kept2")); m = got[0] if isinstance(got, tuple) else got
    how = [s.label for s in m.seen[m.you]][-1]; first = [a.label for a in m.legal()][:3]; k = 0
    while not m.ended and k < 40:
        while m.foe_step(): pass
        if m.ended: break
        a = [a for a in m.legal() if not a.disabled_reason][0]; assert m.act(a.id) is None; k += 1
    print(m.setup.game, p.stem, "went on", k, "moves", "to its end" if m.ended else "", "|", how[:60], "|", first)
