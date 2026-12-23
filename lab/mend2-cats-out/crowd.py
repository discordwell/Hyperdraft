import random, sys
from collections import Counter
from src.ai.cat_house.bot import _to_the_end_of_the_trick as T, _cost
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
D = [(d.head, d.cats) for d in DECKS.values()]; best = Counter(); at8 = Counter(); n = int(sys.argv[1]); by = Counter()
for k in range(n):
    r = random.Random(k); a, b = r.sample(range(6), 2); h = E.deal((D[a], D[b]), k); top = [0, 0]
    while h.phase != E.OVER:
        s, ms = E.to_move(h), E.legal(h); top[s] = max(top[s], len(h.hand[s]))
        E.play(h, max(ms, key=lambda m: T(h, s, m) - _cost(h, m) + r.random()))
    for s, d in ((0, a), (1, b)): best[top[s]] += 1; by[list(DECKS)[d]] += top[s] >= 8
print({k: '%.1f' % (100 * v / 2 / n) for k, v in sorted(best.items())}, dict(by))
