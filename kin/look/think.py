import sys, time
sys.path.insert(0, '~/wt/kin')
from src.ai.kindling import registry as r
from src.ai.kindling.port import PORT
from src.engine import kindling_core as C
import statistics as S
per, steps, longest = {}, {}, 0
t0 = time.time()
for seed, (a, b) in enumerate((('dawn', 'fen'), ('storm', 'tent'), ('thieves', 'orchard'))):
    m = r.build_match(seed, a, b, lambda s: r.BOTS['hard'](seed, a)(s), lambda s: r.BOTS['hard'](seed, b)(s))
    first = {}
    while (d := PORT.decision(m.game)) is not None and time.time() - t0 < 100:
        turn = (seed, m.game.st.turn)
        t, c = time.time(), time.process_time()
        acts = PORT.legal(m.game, d)
        bot = m.bots[d.seat]
        a_ = bot.decide(m.game, d, PORT)
        dt = time.process_time() - c
        per[turn] = per.get(turn, 0) + dt; steps[turn] = steps.get(turn, 0) + 1; longest = max(longest, dt)
        first.setdefault(turn, dt)
        PORT.apply(m.game, a_)
v = sorted(per.values())
print('turns', len(v), 'cpu s per turn: median', round(S.median(v), 2), 'worst', round(v[-1], 2), 'longest single', round(longest, 2), 'steps per turn', round(S.mean(steps.values()), 1), 'most', max(steps.values()))
