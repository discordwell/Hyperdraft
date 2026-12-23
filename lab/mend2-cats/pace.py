"""Seconds of Hard for each decision, five against six dealt, turn about in one process. python pace.py <matches>"""
import random, sys, time
from src.ai.cat_house.bot import Bot
from src.ai.cat_house.port import PORT, SEATS
from src.ai.cats import registry as R
from src.engine import cat_house as E
pairs, T = [p for p in R.pairings()], {5: [], 6: []}
by = {5: {}, 6: {}}
for k in range(int(sys.argv[1])):
    a, b = pairs[(k * 7 + 1) % 36]
    for hand in (5, 6):
        E.HAND = hand
        m = R.build_match(k, a, b, R.BOTS["regular"](k, a), R.BOTS["regular"](k, b)); g = m.game
        hard = {s: Bot(s, "hard", random.Random(k)) for s in SEATS}; rng = random.Random(k)
        while (d := PORT.decision(g)) is not None:
            if len(E.legal(g)) > 1 and rng.random() < 0.5:
                at, rd = time.process_time(), g.round
                PORT.apply(g, hard[d.seat].decide(g, d, PORT)); s = time.process_time() - at
                T[hand].append(s); by[hand].setdefault(rd, []).append(s)
            else:
                PORT.apply(g, m.bots[d.seat].decide(g, d, PORT))
for h, t in T.items():
    t.sort(); print(h, 'dealt:', len(t), 'decisions, processor seconds: median %.2f, 9 in 10 under %.2f, longest %.2f' % (t[len(t) // 2], t[len(t) * 9 // 10], t[-1]), 'by round', ' '.join(f"{sorted(by[h][r])[len(by[h][r]) // 2]:.2f}" for r in sorted(by[h])))
