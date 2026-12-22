import sys,random,time
sys.path.insert(0,'~/wt/clankers-balance')
from src.table.game import Setup, table_game
from src.table import thinking
from src.ai.clankers import registry
r=table_game('clankers')
for seed,(a,b) in enumerate((('forge','ethos'),('mirth','bulwark'))):
    d=r.deal(Setup('clankers',(a,b),None,'hard',seed)); g=d.game; n=0
    bots={'p1':registry.BOTS['hard'](1,a)('p1'),'p2':registry.BOTS['hard'](2,b)('p2')}
    seen=set()
    while (q:=r.port.decision(g)) is not None and g.state.turn<9:
        if (g.state.turn,q.kind) not in seen:
            seen.add((g.state.turn,q.kind)); t0=time.time(); ls=r.lines(g,q.seat,a if q.seat=='p1' else b,1.0,seed); t1=time.time()
            f=thinking.weigh(r,g,q.seat,ls,5,until=time.monotonic()+1.5) if ls else []
            print(g.state.turn,q.kind,len(ls),round(t1-t0,2),[(round(x.mean,2),x.tries,len(x.line)) for x in f])
        r.port.apply(g,bots[q.seat].decide(g,q,r.port))
