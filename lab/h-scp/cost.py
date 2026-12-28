"""cost.py MATCH   how long each preview takes, and what the breaking-in ones call sure."""
import sys, time
from pathlib import Path
sys.path.insert(0, "~/wt/h-scp")
from src.table import store
match = store.load(sys.argv[1], Path("/tmp/hd-table-8414"))[0]
for a in match.legal():
    if a.disabled_reason or not a.chance: continue
    t = time.perf_counter(); p = match.preview(a.id); t = time.perf_counter() - t
    y = p["board"]["you"]
    print(f"{1000*t:6.0f} ms {a.label[:60]:60} score {y['score']} money {y['money']} hand {y['hand_size']}")
