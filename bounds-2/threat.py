import sys, time, random
sys.path.insert(0, "~/wt/bounds-2")
from src.table.games import hearthstone as H
r = random.Random(1)
worst = (0,)
for n in range(400):
    blows = []
    for _ in range(6):
        a = r.randint(1, 12); wind = r.random() < (n % 5) / 4
        blows += [(a, a)] * (2 if wind else 1)
    blows += [(r.randint(1, 9),) * 2] * r.choice((1, 2))
    walls = tuple((r.choice((3, 5, 8, 12, 20)), r.random() < .3) for _ in range(r.randint(1, 6)))
    H._through.cache_clear()
    t = time.process_time(); H._through(tuple(sorted(blows)), walls); t = time.process_time() - t
    if t > worst[0]:
        worst = (t, blows, walls); print(round(t, 3), len(blows), blows, walls, H._through.cache_info(), flush=True)
