import sys, time, importlib.util; sys.path.insert(0, sys.argv[1])
import src.ai.core.uncollected as U
if sys.argv[2] == "old":
    import gc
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
import random
from src.table.game import Setup, table_game
from src.ai.mtg import registry
from src.ai.core import bench
R = table_game("mtg"); t0 = time.process_time(); n = 0
for seed in range(3):
    d = R.deal(Setup("mtg", ("mono_red_netdeck", "golgari_midrange_netdeck"), None, "hard", seed))
    for b in d.bots.values(): getattr(b, "bot", b).clock = None
    g = d.game
    for _ in range(70):
        q = R.port.decision(g)
        if q is None: break
        with U.uncollected(): a = d.bots[q.seat].decide(g, q, R.port)
        R.port.apply(g, a); n += 1
print(sys.argv[2], n, "decisions", round(time.process_time() - t0, 2), "s cpu")
