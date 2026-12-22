import sys, json; sys.path.insert(0, sys.argv[1])
from pathlib import Path; from collections import Counter
from src.table import store
from src.table.match import Match, Stale
import logging
says = []
class H(logging.Handler):
    def emit(self, r): says.append(r.getMessage())
logging.getLogger("src.table.store").addHandler(H()); logging.getLogger("src.table.store").setLevel(20)
n = Counter()
for f in sorted(Path(sys.argv[2]).glob("*.json")):
    says.clear(); rec = json.loads(f.read_text())
    try:
        m, _ = store.load(f.stem, f.parent)
        how = "position" if says else "moves"
        n[how] += 1
        if says and n[how] < 5: print(says[0][:300])
        gone = rec["log"]
        assert m.log == gone
        if m.ended is None:   # play on, both sides
            for _ in range(25):
                if m.ended is not None: break
                ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in m.rules.asides]
                m.act((ok or m.legal(m.mover))[0].id, m.mover)
            n["played on " + how] += 1; n["faults"] += len(m.faults)
    except Stale as why:
        n["cannot go on"] += 1; print("STALE", str(why)[:300])
    if "nomoves" not in sys.argv:  # and only what is kept when the disk is full: moves + mark
        try:
            m = Match.replay(f.stem, store._setup(rec), rec["log"]); n["same by moves" if m.same(rec) else "moves lead elsewhere"] += 1
        except Exception as why: n["moves alone fail"] += 1; print("  moves alone:", str(why)[:120], rec["setup"]["decks"])
print(dict(n))
