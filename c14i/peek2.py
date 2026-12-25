import json,sys,os
sys.path.insert(0,'~/wt/check-shelf')
from src.table.match import Match
import src.table.match as M, inspect
from src.table import telling
i,n=sys.argv[1],int(sys.argv[2])
j=json.load(open(f'~/lab/critic14/mc2/ids/{i}.json'))
S=getattr(M,'Setup'); s=j['setup']; f=inspect.signature(S).parameters
s={k:(tuple(v) if isinstance(v,list) else v) for k,v in s.items() if k in f}
m=Match('peek',S(**s))
for x in j['log'][:n]:
    m._take(m._named(x) or next(a for a in m.game.legal() if a.id==x))

for x in sys.argv[3:]:
    m._take(m._named(x) or next(a for a in m.game.legal() if a.id==x))
mv=m.mover; print('mover',mv,'last',m.steps[-1].label if m.steps else None)
b=m.board(seat=mv); g=m.game
print(m.rules.tell(b) if hasattr(m,'rules') and type(m.rules).tell else telling.position(b))
for a in m.legal(mv):
    print((a.label, a.why_not if hasattr(a,'why_not') else ''))
