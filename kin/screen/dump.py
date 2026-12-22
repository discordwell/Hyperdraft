import json,sys
sys.path.insert(0,'.')
from src.table.match import Match
from src.table.game import Setup
import inspect
print(inspect.signature(Setup))
m=Match('x',Setup('kindling',('orchard','tent'),0,'regular',7))
import random
r=random.Random(3)
n=0
while m.ended is None and n<400:
    n+=1
    if m.bot_to_move: m.foe_step(); continue
    L=[a for a in m.legal() if not a.disabled_reason]
    pr={'grow':0,'attack':5,'feed':1,'lay':1,'play':2,'end_turn':9}
    L.sort(key=lambda a:(pr.get(a.kind,3)+(4 if a.kind=='attack' and any(b.kind in('grow','lay','feed') for b in L) else 0),r.random()))
    m.act(L[0].id)
S=m.steps
json.dump([s.__dict__ if hasattr(s,'__dict__') else s for s in S],open('/tmp/kin/screen/match.json','w'),default=str)
print(len(S),m.ended)
