"""Bots' matches played before the server listens, kept at the marks: KEPT[(seed, n)]."""
import random
from src.ai.core.fork import fork
from src.ai.mtg import registry as R, port as P
MARKS = {500: (98, 104), 507: (125,), 217: (116, 128, 135), 105: (431, 435, 443, 453)}
KEPT = {}
def play():
    for seed, marks in MARKS.items():
        d = random.Random(seed).sample(sorted(R._decks()), 2)
        m = R.build_match(seed, *d, R.BOTS['regular'](1, d[0]), R.BOTS['regular'](2, d[1])); g = m.game
        P.PORT.start(g); n = 0
        while (q := P.PORT.decision(g)) is not None and n <= max(marks):
            if n in marks: KEPT[(seed, n)] = fork(g); print('kept', seed, n, flush=True)
            P.PORT.apply(g, m.bots[q.seat].decide(g, q, P.PORT)); n += 1
