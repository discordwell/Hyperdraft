import random, collections, sys
sys.path[:0] = ['~/wt/cats', '~/wt/cats/tests/cards/cats']
from src.ai.cat_house.bets import bet
from src.cards.cats.house import CATS, DECKS
from src.engine import cat_house as E
rng = random.Random(4); wide = collections.Counter(); ex = []; n = 0
for seed in range(60):
    a, b = (DECKS[rng.choice(sorted(DECKS))] for _ in range(2))
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), seed)
    while h.phase != E.OVER:
        m = rng.choice(E.legal(h))
        if h.phase == E.LEAD:
            f = bet(h, h.leader, m >> 2, m & 3); ends = [f[x] for x in ('won', 'lost') if f[x]]
            y, t = f['answered']['you'], f['answered']['foe']
            top, low = max(e['you']['points'][2] for e in ends), min(e['foe']['points'][0] for e in ends)
            bt, bl = max(e['you']['better'][2] for e in ends), min(e['foe']['better'][0] for e in ends)
            n += 1; wide[('you', top - y['points'])] += 1; wide[('foe', t['points'] - low)] += 1
            ex.append((h.round if hasattr(h, 'round') else 0, h.cats[m >> 2].name, E.PLACES[m & 3], (y['points'], top), (low, t['points']), (y['better'], bt), (bl, t['better']), f['won'] and f['won']['you']['points'], f['lost'] and f['lost']['you']['points']))
        E.play(h, m)
print(n, sorted(wide.items()))
for e in rng.sample(ex, 25): print(e)
print([e for e in ex if 'Fourth' in e[1]][:12])
