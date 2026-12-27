# reveal.py <id>: AFTER a match is over: the match again from the other side, at each of their moves in their own turn (what they held, what they could do, what they did)
import sys, json, os, dataclasses
sys.path.insert(0, '~/wt/mend2-yugioh'); os.chdir('~/wt/mend2-yugioh'); os.environ['HYPERDRAFT_TABLE_DIR'] = '/tmp/c9b-reveal'
from src.table.match import Match, Setup
from src.table import telling
d = json.load(open(f'/tmp/{sys.argv[1]}.json')); assert d['over'], 'not over'
s = d['setup']; s['decks'] = tuple(s['decks']); s = Setup(**s)
n = int(sys.argv[2]) if len(sys.argv) > 2 else None
log = d['log'][:n] if n else d['log']
m = Match.replay('x', s, log)
import src.server.routes.table as T
g = T.table_game(s.game); foe = [x for x in m.seats if x != m.you][0] if hasattr(m, 'seats') else None
b = g.board(m.now.game if hasattr(m.now, 'game') else m._game, foe)
print(g.tell(b) if type(g).tell else telling.position(b))
