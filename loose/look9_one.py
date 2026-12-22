import sys, time, gc; sys.path.insert(0, sys.argv[1])
if len(sys.argv) > 2:
    import src.ai.core.uncollected as U
    from contextlib import contextmanager
    U._n = 0
    @contextmanager
    def un():
        U._n += 1; gc.disable()
        try: yield
        finally:
            U._n -= 1
            if not U._n: gc.enable()
    U.uncollected = un
from pathlib import Path; from src.table import store
tot = [0.0, 0]; b = [0]
def cb(p, i):
    if p == "start": b[0] = time.perf_counter()
    else: tot[0] += time.perf_counter() - b[0]; tot[1] += 1
gc.callbacks.append(cb)
f = Path("/tmp/look9-kept/3/0000000300000000.json"); t = time.process_time()
import json; from src.table.match import Match
rec = json.loads(f.read_text()); m = Match.replay(f.stem, store._setup(rec), rec["log"][:60]); print(sys.argv[2:], "60 moves", round(time.process_time() - t, 1), "s cpu, gc", round(tot[0], 1), tot[1])
