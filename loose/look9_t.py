import sys, time; sys.path.insert(0, sys.argv[1])
from pathlib import Path; from src.table import store; from src.table.match import Match, Stale
import json
for f in sorted(Path(sys.argv[2]).glob("*.json"))[:14]:
    t = time.monotonic()
    try: m, _ = store.load(f.stem, f.parent); r = "ok"
    except Stale as e: r = str(e)[:80]; m = None
    a = time.monotonic() - t; t = time.monotonic(); worst = 0
    if m and m.ended is None:
        for _ in range(25):
            if m.ended is not None: break
            ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in m.rules.asides]; t1 = time.monotonic(); i = (ok or m.legal(m.mover))[0]; m.act(i.id, m.mover); worst = max(worst, (time.monotonic() - t1, i.label)) if worst else (time.monotonic() - t1, i.label)
    print(f.stem, r, len(json.loads(f.read_text())["log"]), round(a, 1), "s; played on", round(time.monotonic() - t, 1), worst, flush=True)
