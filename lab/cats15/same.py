"""What old and new Hard do where the critic praised it: 2fafdea2d6c94922 before log 10 (lead for its sick bowl, holding the Doctor), 13 (the Doctor walks), 20 (Eduardo guards); 13ebd5dcfd514258 before 15 (Whiskers) and 20 (Mayhem)."""
import collections, json, random, sys
sys.path.insert(0, '~/wt/cats')
from src.ai.cat_house import bot as B
from src.ai.cat_house.judge import Judge
from src.ai.cat_house.port import action
from src.table import store
from src.table.match import Match
for f, ks in (('2fafdea2d6c94922', (6, 10, 13, 18)), ('13ebd5dcfd514258', (5, 11, 15, 16, 20))):
    d = json.load(open(f'~/lab/cats15/{f}.json')); log = d.get('log') or d['moves']
    for k in ks:
        h = Match.replay('x' * 16, store._setup(d), log[:k]).now.game; me = B.E.to_move(h); legal = B.E.legal(h)
        if len(legal) < 2: print(f[:4], k, 'one move only'); continue
        name = lambda m: action(h, m).id.replace(action(h, m).id.split(':')[1], h.cats[m >> 2].key) if m >= 4 else action(h, m).id
        for judged in (False, True):
            c = collections.Counter(name(max(legal, key=lambda m: r[m][0] if m in r else -1)) for r in (B.search(h.copy(), me, 10000, random.Random(s), None, Judge(h) if judged else None) for s in range(8)))
            print(f[:4], k, 'round', h.round, 'played', log[k], 'new' if judged else 'old', dict(c), flush=True)
