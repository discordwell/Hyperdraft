import sys, faulthandler; faulthandler.dump_traceback_later(14, exit=True); sys.path.insert(0, sys.argv[1])
from pathlib import Path; from src.table import store
import time
f = sorted(Path(sys.argv[2]).glob("*.json"))[0]; t = time.monotonic(); m, _ = store.load(f.stem, f.parent); print("loaded", time.monotonic() - t)
for _ in range(25):
    if m.ended is not None: break
    ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in m.rules.asides]; i = (ok or m.legal(m.mover))[0]; m.act(i.id, m.mover); print(i.label, round(time.monotonic() - t, 1), flush=True)
