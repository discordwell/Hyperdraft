"""why.py FILE i:at ...: how they win after that turn."""
import json,sys
sys.path.insert(0,'/tmp/pksure'); sys.path.insert(0,'.')
argv=sys.argv[1:]; sys.argv=['x']
import death as D, see, judge as J
from src.ai.pokemon import win as W
from src.engine import pokemon_core as C
M={m['i']:m for m in map(json.loads, open(argv[0]))}
for a in argv[1:]:
    i,at=map(int,a.split(':')); c=next(c for c in D.ends(M[i]) if c['at']==at); g,me=c['g1'],c['me']
    print('==',a, M[i]['a'], M[i]['b'], 'me', me); see.show(g, me)
    w=W.blind(g, me); s=W.Search(1-me, g.turn if g.mover!=me else g.turn+1, 5000)
    line=s.line(w); print('   they:', J.names(w if False else g, line) if line and C.mover(g)!=me else line)
