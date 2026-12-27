import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
from src.table.game import table_game
rules=table_game('mtg'); port=rules.port
T=type(port); oa=T.apply; log=[]
def ap(self,g,m,*a,**k):
    d=self.decision(g); r=oa(self,g,m,*a,**k)
    log.append((id(g),d.seat,d.kind,getattr(m,'label',m),r is None, self.decision(g), g.state.pending_choice)); return r
T.apply=ap
try: print(L.from_the_door('mtg',22))
except Exception as e:
    g=log[-1][0]
    last=[x for x in log if x[0]==log[-1][0]]
    import collections; main=collections.Counter(x[0] for x in log).most_common(1)[0][0]
    for x in [x for x in log if x[0]==main][-6:]: print(str(x)[:400])
    print('---'); 
    import gc
    g=next(x for x in gc.get_objects() if id(x)==main)
    cur=getattr(g.state,'__dict__',{}); 
    for k,v in cur.items():
        if isinstance(v,dict) and 'decision' in v: print(k,str(v)[:1500])
    print([ (m.label,m.id) for m in port.legal(g,port.decision(g))][:5])
