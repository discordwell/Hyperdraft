"""How often the draft pays otherwise than before: quick players, whole matches."""
import sys, random; sys.path.insert(0,'.')
from src.engine import draft_core as D
from src.ai.draft import quick, registry
from collections import Counter
seen = Counter()
real = D.pay
def pay(g, seat, cost, oid=None):
    have = [h for h in D._purse(g, seat) if h[2] in (4, 5)]
    seen['pays'] += 1
    seen['two or more creatures could'] += len(have) > 1
    seen['of unlike power'] += len({D.seen(g, h[0]).p for h in have}) > 1
    seen['unlike, and one is tapped'] += len({D.seen(g, h[0]).p for h in have}) > 1 and cost.value > len([h for h in D._purse(g, seat) if h[2] < 4])
    return real(g, seat, cost, oid)
D.pay = pay
from src.ai.draft.port import PORT
from src.ai.core.seeds import seed_for
matches = 0
import time; t = time.time()
class Q:
    def __init__(s, seat, dice): s.seat, s.dice = seat, dice
for r in range(6):
    for a, b in registry.pairings():
        if 'G' not in a + b: continue
        m = registry.build_match(seed_for(5, a + b, r), a, b, registry.BOTS['random'](1, a), registry.BOTS['random'](2, b)); g = m.game; dice = random.Random(r); matches += 1
        while g.g.over is None and g.g.ask is not None and g.g.turn < 60: D.apply(g.g, quick.move(g.g, dice))
        if time.time() - t > 80: break
print(matches, dict(seen))
