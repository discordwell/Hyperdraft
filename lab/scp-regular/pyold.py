"""pyreg.py N [seed] : N matches a pairing of the game's own Regular against itself: the brief's numbers, and the time a move takes"""
import sys,time,random; sys.path.insert(0,"~/wt/scp-balance")
from multiprocessing import Pool
from src.ai.scp import registry
from src.engine.scp_core import GUARDS,THIEVES,MONSTER
def one(a):
    g,t,seed=a
    m=registry.build_match(seed,g,t,registry.BOTS['regular'](seed,g),registry.BOTS['regular'](seed,t)); s=m.game.site
    bots=[m.bots['guards'],m.bots['thieves']]; out=dict(g=g,t=t,lies=0,true=0,drop=0,came=set(),laid=0,ms=([],[]))
    while s.over is None:
        side=s.to_move()[0]; was=[c.card for c in s.cells]; b=time.perf_counter(); mv=bots[side].move(s); out['ms'][side].append(time.perf_counter()-b)
        if side==THIEVES and mv[0]=='drop': out['drop']+=1
        if mv[0]=='lay' and s.cards[mv[1]].kind!=MONSTER: out['laid']+=1
        run=s.run; hid=run.place if run is not None and run.place and was[run.place]>=0 and was[run.place] not in s.seen else 0
        s.log=[]; s.do(mv)
        if s.run is not None: out['came'].add(s.turn)
        for e in s.log:
            if e['what']=='open' and e['place'] and e['card']>=0: out['true' if s.cards[e['card']].kind==MONSTER else 'lies']+=1
    out['win']=s.over[0]==GUARDS; out['why']=s.over[1]; out['rounds']=s.turn/2; out['came']=len(out['came']); return out
from src.ai.scp import bot as B
B.LEVELS['regular']=(B.LEVELS['regular'][0],B.Budget(120,(0,-1),1.0))
if __name__=='__main__':
    n=int(sys.argv[1]); seed=int(sys.argv[2]) if len(sys.argv)>2 else 9000
    with Pool(4) as p: R=p.map(one,[(g,t,seed+i) for i in range(n) for g,t in registry.pairings()],chunksize=4)
    k=len(R); mean=lambda q: sum(r[q] for r in R)/k
    print(k,'matches, guards win',100*mean('win'),'lies opened',mean('lies'),'of laid',mean('laid'),'true',mean('true'),'thrown',mean('drop'),'rounds',mean('rounds'),'come in',mean('came')/mean('rounds'))
    for side in (0,1):
        x=sorted(v for r in R for v in r['ms'][side]); print(['guards','thieves'][side],'ms a move: half',1e3*x[len(x)//2],'90th',1e3*x[int(.9*len(x))],'worst',1e3*x[-1])
