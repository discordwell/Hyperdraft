import gc, sys, time, random, tempfile
from pathlib import Path
from src.table import store
from tests.table.test_match import begin, enabled
T = {}; spent = []
def cb(phase, info):
    if phase == "start": T["a"] = time.perf_counter()
    else: spent.append((round((time.perf_counter() - T["a"]) * 1000, 1), info["generation"]))
gc.callbacks.append(cb)
tmp = Path(tempfile.mkdtemp()); m, rng = begin("mtg", 1), random.Random(1); m.id = "%016x" % 1
for i in range(70):
    if m.ended is not None: break
    m.foe_step() if m.bot_to_move else m.act(rng.choice(enabled(m)).id)
    spent.clear(); a = time.perf_counter(); store.save(m, tmp); ms = (time.perf_counter() - a) * 1000
    if ms > 20: print(i, round(ms, 1), "ms, of it collecting:", [s for s in spent if s[0] > 1])
print("objects", len(gc.get_objects()), "freeze anywhere:", gc.get_freeze_count())
