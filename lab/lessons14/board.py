"""board.py <game> <seed|-> <k> [you foe]: the board after k of the person's moves of the lesson"""
import sys,json; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
g,seed,k,*d=sys.argv[1:]; n=[0]
class Stop(Exception): pass
def sense(m,moves,told):
    n[0]+=1
    if n[0]>int(k):
        b=m.board(); used=json.dumps({x:y for x,y in b.items() if x!='cards'}); print(told); print(json.dumps({x:y for x,y in b.items() if x!='cards'},default=str)[:3500]); print({c:v for c,v in list(b['cards'].items()) if c in used} if False else list(b['cards'].items())[:2]); raise Stop
try: L.play(g,'regular',None if seed=='-' else int(seed),sense=sense,decks=tuple(d) or None)
except Stop: pass
