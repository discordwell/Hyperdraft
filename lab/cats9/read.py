"""What the places say in played matches, and all cats both ways."""
import random, sys
sys.path.insert(0, '~/wt/mend2-cats')
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from src.table.games import cats as T
for c in CATS.values():
    print(f"{c.name}\n    {c.power.says}\n    {c.power.theirs or '='}")
rng = random.Random(3); names = list(DECKS); seen = {}
for seed in range(60):
    a, b = (DECKS[rng.choice(names)] for _ in range(2))
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), seed)
    while h.phase != E.OVER:
        E.play(h, rng.choice(E.legal(h)))
        for me in (0, 1):
            for side in (0, 1):
                for n, (w, t) in zip(E.PLACES, T._says(h, side, me)):
                    seen.setdefault((n, t), w)
            seen.setdefault(('basket', T._basket(h, me)[1]), T._basket(h, me)[0]); seen.setdefault(('clock', T._clock(h)[1]), T._clock(h)[0])
for (n, t), w in sorted(seen.items(), key=lambda x: (x[0][0], len(x[0][1]))): print(n, '|', w, '|', t)
