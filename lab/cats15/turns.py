"""turns.py [matches]: how the big number goes while a round is told: how often it turns back, and on what beats."""
import random, sys, collections
sys.path.insert(0, '~/wt/cats')
from src.table.games.cats import GAME, WHO
from src.ai.cat_house import bot as B
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
n = int(sys.argv[1]) if len(sys.argv) > 1 else 72; show = int(sys.argv[2]) if len(sys.argv) > 2 else 3
names = sorted(DECKS); shapes = collections.defaultdict(list); steps = 0
for m in range(n):
    rng = random.Random(m); a, b = DECKS[names[m % 6]], DECKS[names[m // 6 % 6]]
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), m, first=m // 36 % 2)
    while h.phase != E.OVER:
        me = E.to_move(h); before = h.copy(); h.events = []; moves = E.legal(h)
        E.play(h, B.one_trick_ahead(before, me, rng, 2) if rng.random() < .75 else rng.choice(moves)); steps += 1
        beats = GAME.beats(before, h, None, 'p1')
        for side, who in enumerate(WHO):
            now, path = E.score(before, side), []
            for beat in beats:
                v = beat['set'].get(f'{who}.score', now)
                if v != now or beat['kind'] in ('counts', 'falls') and who in beat.get('gains', {}): path.append((beat['kind'], v - now, h.cats[[c for c in h.cats if __import__('src.ai.cat_house.port', fromlist=['cat_id']).cat_id(c) == beat['sent_by']][0]].key if beat.get('sent_by') else '')); now = v
            ups = [d > 0 for _, d, _ in path if d]
            if len(set(ups)) > 1: shapes[' '.join(k for k, *_ in path if True)[:0] + '>'.join(dict.fromkeys(f'{k}{"/" + s if s else ""}{"+" if d > 0 else "-" if d < 0 else "0"}' for k, d, s in path))].append((m, before.round, who, E.score(before, side), [(k, d) for k, d, _ in path]))
print(steps, 'steps;', sum(map(len, shapes.values())), 'in which a big number turns back')
for k, l in sorted(shapes.items(), key=lambda x: -len(x[1])): print(len(l), k, *(f'\n      {x}' for x in l[:show]))
