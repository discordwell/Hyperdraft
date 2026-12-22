import sys, time, random, tempfile
from pathlib import Path
from src.table import store
from tests.table.test_match import begin, enabled
g = sys.argv[1]; tmp = Path(tempfile.mkdtemp())
for seed in range(2):
    m, rng, t = begin(g, seed), random.Random(seed), []
    m.id = "%016x" % seed
    for _ in range(70):
        if m.ended is not None: break
        m.foe_step() if m.bot_to_move else m.act(rng.choice(enabled(m)).id)
        a, c = time.perf_counter(), time.thread_time(); store.save(m, tmp); t.append((round((time.perf_counter() - a) * 1000, 1), round((time.thread_time() - c) * 1000, 1)))
    s = sorted(t, reverse=True); print(g, seed, len(t), "first", t[0], "worst (wall, own cpu)", s[:5], "median", s[len(s) // 2])
