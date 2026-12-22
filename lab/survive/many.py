"""What the bounds cost: sizes, a save, a sweep of 5,000 matches, and how long the first to open one waits meanwhile."""
import random, shutil, sys, tempfile, time
from pathlib import Path
from src.table import store
from tests.table.test_match import begin, walk
for g in ("cats", "mtg"):
    tmp = Path(tempfile.mkdtemp()); m = begin(g, 3); m.id = "%016x" % 1; walk(m, random.Random(3), 30); store.save(m, tmp)
    size = {p.suffix: p.stat().st_size for p in tmp.iterdir()}
    t = []
    for _ in range(30):
        a = time.perf_counter(); store.save(m, tmp); t.append((time.perf_counter() - a) * 1000)
    store.sweep(time.time() + 8 * 86400, tmp); print(g, size, "left alone:", sum(p.stat().st_size for p in tmp.iterdir()), "save ms", round(sorted(t)[15], 2))
    shutil.rmtree(tmp)
tmp = Path(tempfile.mkdtemp()); m = begin("mtg", 3); walk(m, random.Random(3), 10); m.id = "%016x" % 0; store.save(m, tmp)
for n in range(1, 5000):
    for s in (".json", ".steps"): shutil.copy(tmp / f"{0:016x}{s}", tmp / f"{n:016x}{s}")
for days in (0, 2, 8, 9):
    a = time.perf_counter(); n = store.sweep(time.time() + days * 86400, tmp); print("sweep after", days, "days:", n, "dropped,", round(time.perf_counter() - a, 2), "s,", store._held >> 20, "MB held")
shutil.rmtree(tmp)
