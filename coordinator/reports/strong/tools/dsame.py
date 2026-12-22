"""plays matches of regular v regular and quick v quick by fixed seeds and prints a digest, to compare a compiled tree with a plain one"""
import sys,random,hashlib; sys.path.insert(0,'.')
from src.ai.draft import registry as R, player as P, quick
from src.engine import draft_core as D
from src.table.game import table_game
from src.ai.draft.bot import LEVELS
import json
decks=[d.id for d in table_game("draft").decks()]; out=[]
n=int(sys.argv[1]); LEVELS['hard']=LEVELS['hard']|{'nodes':120,'seconds':999.0}; LEVELS['regular']=LEVELS['regular']|{'seconds':999.0}
rng=random.Random(4)
for s in range(n):
    a,b=rng.sample(decks,2); g=D.new_game((R.deck_list(a),R.deck_list(b)),s)
    ps=[P.Player(0,'hard',random.Random(s),lambda:0.0),P.Player(1,'regular',random.Random(s+1),lambda:0.0)]
    moves=[]
    while g.over is None and g.turn<80:
        m=ps[g.ask.seat].move(g); moves.append(m); D.apply(g,m)
    out.append((g.over,g.turn,hashlib.md5(repr(moves).encode()).hexdigest()[:8]))
print(out)
