"""Where do lines, sure wins and tries take long?  slow.py MATCHES"""
import sys, os, time, random; sys.path.insert(0, os.getcwd())
from src.ai.yugioh import bot as B, guide as G
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60); rows = []
for i in range(int(sys.argv[1])):
    rng = random.Random(i); a, b = rng.choice(NAMES), rng.choice(NAMES); g = new_game(DECKS[a], DECKS[b], i); d = g.duel; d.log = None
    while d.over is None and d.turn < 100:
        mv = Y.moves(d)
        if len(mv) > 1 and rng.random() < .15:
            s = d.ask.seat; c = time.perf_counter; t0 = c(); w = G.sure(d, s); t1 = c(); ls = G.turns(d, s, rng, 8, lambda: c() > t1 + 1.2); t2 = c()
            seeds = [rng.getrandbits(50) for _ in range(20)]
            per = []
            for l in ls[:4]:
                t = c(); [G.fares(d, s, l, x) for x in seeds]; per.append((c() - t) / 20 * 1000)
            rows.append((t1 - t0, t2 - t1, max(per), d.ask.kind, len(ls), i, d.turn, a, b))
        Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
n = len(rows); print(n, 'positions')
for k, name in enumerate(('sure s', 'turns s', 'try ms')):
    v = sorted(r[k] for r in rows); print(f'{name}: median {v[n//2]:.3f} 90% {v[int(n*.9)]:.3f} 99% {v[int(n*.99)]:.3f} max {v[-1]:.3f}')
for k in (0, 1, 2):
    for r in sorted(rows, key=lambda r: -r[k])[:5]: print(k, [round(x, 3) if isinstance(x, float) else x for x in r])
