"""twin.py <looks> <seeds from> <to> [k=6]: what Hard's search says of the lead in 2fafdea2d6c94922 before step 7, with so many looks."""
import json, random, sys, time
sys.path.insert(0, '~/wt/cats')
from src.table import store
from src.table.match import Match
from src.ai.cat_house import bot as B
from src.ai.cat_house.judge import Judge
from src.engine import cat_house as E
looks, a, b = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); k = int(sys.argv[4]) if len(sys.argv) > 4 else 6; judge = 'judge' in sys.argv
d = json.load(open('~/lab/cats15/2fafdea2d6c94922.json'))
m = Match.replay('x' * 16, store._setup(d), d['log'][:k]); h = m.now.game; me = E.to_move(h)
print('round', h.round, 'phase', h.phase, 'mover', me, 'played then:', d['log'][k], 'scores', E.score(h, 0), E.score(h, 1))
for s in (0, 1): print(s, 'hand', [h.cats[c].key for c in h.hand[s]], 'lie', [[h.cats[c].key for c in p] for p in h.lie[s]], 'seen by other', [h.cats[c].key for c in h.hand[s] if h.seen[1 - s] >> c & 1])
for seed in range(a, b):
    t = time.time(); f = B.search(h.copy(), me, looks, random.Random(seed), None, Judge(h) if judge else None)
    top = sorted(f.items(), key=lambda x: -x[1][0])
    print(seed, f'{time.time() - t:.1f}s', *(f"{h.cats[mv >> 2].key}:{E.PLACES[mv & 3]} n{v[0]} w{v[1] / max(1, v[0]):.3f} won{v[4] / max(1, v[0]):.3f}" for mv, v in top[:7]), flush=True)
