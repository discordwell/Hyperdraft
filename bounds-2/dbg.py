import sys, random, time
sys.path.insert(0, "$LEAD/reports/bounds/2")
from lucky import *
from collections import Counter
c = Counter(); t = time.time()
for seed in range(1, 120):
    try:
        g, d = thin(random.Random(seed)); won, each = luck(g.world, 5)
    except Exception as e:
        c[repr(e)[:80]] += 1; continue
    c[won] += 1
    if won: print(seed, d, won, round(each, 3), [g.world.card(x).name for x in g.world.seats[g.world.me].hand], g.world.seats[1-g.world.me].hp, len(g.world.seats[g.world.me].library))
print(c, time.time() - t)
