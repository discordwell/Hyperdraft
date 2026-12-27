"""replay.py <match>: the kept match played again by the rules of TREE, and what the person holds at the start of each of its turns."""
import sys, json, os
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.store import _setup
from src.table.match import Match
from src.engine import clankers_core as C
d = json.load(open(f'~/lab/clankers20/kept/{sys.argv[1]}.json')); S = _setup(d); log = d['log']
last = None
for k in range(1, len(log) + 1):
    try: m = Match.replay('x', S, log[:k])
    except Exception as e: print('step', k, type(e).__name__, e); break
    s = m.game.state
    if s.phase == 'over': print('over', s.winner, s.cause); break
    if s.active == S.you and s.turn != last and s.phase == 'main':
        last = s.turn; q = s.seats[S.you]; can = [C.label(s, x) for x in C.moves(s)]
        print(f'step {k} turn {s.turn} life {q.life}:{s.seats[1-S.you].life} compute {q.compute} floor {[r.card.name for r in q.floor]} hand {[s.names[x].name + "/" + s.names[x].kind for x in q.hand]} moves {len(can)}: {can[:4]}')
