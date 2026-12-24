import sys; sys.path.insert(0,'~/wt/scp')
exec(open('/tmp/scp12_t.py').read().split('for store')[0])
from src.ai.scp.bot import *; from src.ai.scp.port import PORT
from src.engine.scp_core import OFFICE
s=a(); print([ [s.cards[d].key for d in c.doors] for c in s.cells], len(s.shut), s.run_refusal(0))
for w in (0.0,1.0):
  for tries in (600,3000):
    s=a(); thief={**quick.THIEF,'store':w}
    m,vs=think(s,0,random.Random(1),replace(HARD,tries=tries),thief=thief); 
    print(w,tries,', '.join(f"{PORT.action(s,mv).label} {v:.3f}" for v,mv in vs[:6]), [f"{v:.3f}" for v,mv in vs if mv[0]=='door' and mv[2]==0])
s=a(); s.do(('end',)) if ('end',) in s.moves() else None
# how often do the played-out thieves go to the office in their next turn
for w in (0.0,.5,1.0):
    n=0; thief={**quick.THIEF,'store':w}; got=0
    for k in range(200):
        r=random.Random(k); x=a(); redeal(x,0,r); 
        while x.turn==21: x.do(quick.pick(x,r))
        was=0
        while x.turn==22 and x.over is None:
            m=quick.pick(x,r,quick.GUARD,thief); was|=m==('run',0); 
            if m==('open',) and x.run.place==0: got+=1
            x.do(m)
        n+=was
    print(w,'runs at the office',n/200,'opened',got/200)
