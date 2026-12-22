"""bench.py <tree>: the seconds Hard needs without a clock for the same positions, whatever the tree's guard rule."""
import random, sys, time
tree = sys.argv[1]; sys.path.insert(0, tree)
from src.engine import depths_core as C
from src.cards.depths.fleets import FLEETS
from src.ai.depths.think import Thinker
from src.ai.depths.bot import LEVELS
names = list(FLEETS); positions = []
for seed in range(14):
    rng = random.Random(seed)
    s = C.new_sea((FLEETS[names[seed % 4]], FLEETS[names[(seed // 4 + seed + 1) % 4]]), seed)
    for _ in range(4 + seed % 5):
        for _ in range(4):
            ms = [m for m in C.moves(s) if m.kind in ("launch", "rise", "dive")]
            if ms: C.do(s, rng.choice(ms))
        C.do(s, C.Move("end"))
    if s.winner is None: positions.append(s)
t0 = time.process_time(); n = 0
for i, s in enumerate(positions):
    line = Thinker(s.active, LEVELS["hard"].effort, random.Random(i)).turn(s)
    n += len(line)
print(tree, C.__file__.rsplit("/", 1)[1], len(positions), "turns", n, "moves", round(time.process_time() - t0, 2), "s")
