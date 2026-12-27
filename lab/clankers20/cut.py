"""cut.py <match json> [k ...]: the match cut after k moves, as records the server plays on from (into cut/); without k: what stands there after each."""
import sys, json, os
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.store import _setup
from src.table.match import Match
from src.engine import clankers_core as C
f, *ks = sys.argv[1:]; d = json.load(open(f)); S = _setup(d); log = d['log']
if ks:
    for k in map(int, ks):
        i = f'c2000000{os.path.basename(f)[:4]}{k:04d}'; json.dump({'id': i, 'setup': d['setup'], 'guest': None, 'log': log[:k], 'over': False}, open(f'~/lab/clankers20/cut/{i}.json', 'w')); print(i)
else:
    for k in range(1, len(log) + 1):
        try: m = Match.replay('x', S, log[:k])
        except Exception as e: print('step', k, type(e).__name__, str(e)[:200]); break
        s = m.game.state; q, r = s.seats[S.you], s.seats[1 - S.you]
        print(k, log[k - 1] if isinstance(log[k - 1], str) else str(log[k - 1])[:60], s.phase, 'you' if s.active == S.you else 'foe', f'{q.life}:{r.life}', f'mine {len(q.floor)} + {[x.card.name for x in q.machines]}', f'theirs {len(r.floor)} + {[x.card.name for x in r.machines]}')
