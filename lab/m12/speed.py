"""speed.py <seed> : one match hard against hard; time in paying, and paying's share"""
import sys, time; sys.path.insert(0, '.')
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.engine.mana import ManaSystem
t = [0, 0.0, 0]; old = ManaSystem.pay_cost
def pay(self, *a, **k):
    s = time.perf_counter()
    try: return old(self, *a, **k)
    finally: t[0] += 1; t[1] += time.perf_counter() - s
ManaSystem.pay_cost = pay
if hasattr(ManaSystem, '_kindest_payment'):
    P = ManaSystem._plan_payment
    def plan(self, *a, **k): t[2] += 1; return P(self, *a, **k)
    ManaSystem._plan_payment = plan
decks = [d for d in sorted(R._decks())]
for seed in map(int, sys.argv[1:]):
    m = R.build_match(seed, decks[seed % 8], decks[(seed * 3 + 1) % 8], R.BOTS['hard'](1, 'a'), R.BOTS['hard'](2, 'b')); g = m.game; PORT.start(g); s = time.perf_counter(); n = 0; t[:] = [0, 0.0, 0]
    while (d := PORT.decision(g)) is not None and g.state.turn_number < 14: PORT.apply(g, m.bots[d.seat].decide(g, d, PORT)); n += 1
    print(seed, 'decisions', n, 'seconds', round(time.perf_counter() - s, 1), 'pays', t[0], 'paying', round(t[1], 2), 'plans', t[2], flush=True)
