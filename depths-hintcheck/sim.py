import sys,random,collections,statistics as st,time
sys.path.insert(0,'~/wt/hints')
from src.ai.depths.registry import *
from src.ai.depths.port import PORT,SEATS
lvl,seed0,limit=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
t0=time.time(); out=[]
B=BOTS[lvl]; seed=seed0
ps=[(a,b) for a,b in pairings() if a!=b]
while time.time()-t0<limit:
    a,b=ps[seed%len(ps)]
    m=build_match(seed,a,b,B(seed,a),B(seed+1,b)); g=m.game
    hull=[25,25]; start=None; big={}; turn=0
    n=0
    while (d:=PORT.decision(g)) is not None and n<1500:
        if g.sea.turn!=turn:
            turn=g.sea.turn; start=[g.sea.flagship(i).left for i in (0,1)]
        act=m.bots[d.seat].decide(g,d,PORT)
        before=g.sea.turn; foe=1-g.sea.active
        PORT.apply(g,act); n+=1
        if g.sea.turn==before: 
            dmg=start[foe]-g.sea.flagship(foe).left
            r=g.sea.round; big[r]=max(big.get(r,0),dmg)
    if g.sea.winner is None: seed+=1; continue
    w=g.sea.winner
    print(a,b,[a,b][w],g.sea.round,max(big.values()),min([r for r,x in big.items() if x>=8] or [99]),g.sea.cause,sep='|',flush=True)
    seed+=1
