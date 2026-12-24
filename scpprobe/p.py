import sys,random,time,statistics as st
sys.path.insert(0,'~/wt/hints')
from collections import Counter,defaultdict
from src.ai.scp.registry import build_match,BOTS,pairings
from src.ai.scp import quick
from src.engine import scp_core as C
lvl=sys.argv[1]; per=int(sys.argv[2]); limit=float(sys.argv[3]); n0=int(sys.argv[4])
r=random.Random(5); t0=time.time()
L=defaultdict(list); why=Counter(); lay=defaultdict(Counter); hot=defaultdict(Counter); off=defaultdict(Counter); close=Counter(); chosen=Counter(); lastone=Counter(); n=0
def playout(s):
    k=0
    while s.over is None and k<3000:
        s.do(quick.pick(s,r)); k+=1
    return s.over[0] if s.over else 1
for seed in range(per):
  for g,t in pairings():
    if time.time()-t0>limit: break
    m=build_match(1000+n0+seed,g,t,BOTS[lvl](seed,g),BOTS[lvl](seed+77,t)); s=m.game.site; k=0
    from src.ai.scp.port import SEATS
    while s.over is None and k<2500:
        seat,kind=s.to_move(); run=s.run
        islie=False
        if kind=='close' and run.place and run.met==0:
            c=s.cells[run.place].card
            if s.cards[c].kind!='monster':
                islie=True
                if r.random()<.5:
                  for mv in ('close','leave'):
                    for _ in range(4):
                        q=s.clone(); q.rng=r.getrandbits(64); q.do((mv,)); close[mv,playout(q)]+=1
        b=m.bots[SEATS[seat]]
        mv=b.move(s) if lvl!='quick' else quick.pick(s,r)
        if islie: chosen[mv[0]]+=1
        if mv[0]=='lay': lay[g][s.cards[mv[1]].kind=='monster']+=1
        if mv[0]=='run' and mv[1] and s.cells[mv[1]].card>=0 and s.cells[mv[1]].heat>=2: hot[g][s.cards[s.cells[mv[1]].card].kind=='monster']+=1
        if mv[0]=='run' and mv[1]==0 and s.hand[0]: off[g][sum(s.cards[x].kind=='monster' for x in s.hand[0])/len(s.hand[0])]+=1
        s.do(mv); k+=1
    n+=1; L[g].append((s.turn+1)//2); why[g,s.over]+=1
print(lvl,n,'matches',round(time.time()-t0))
for g in L: print(g,'median',st.median(L[g]),'range10-90',sorted(L[g])[len(L[g])//10],sorted(L[g])[-1-len(L[g])//10], 'lay monster share',lay[g][True]/max(1,sum(lay[g].values())),'hot broken into monster',dict(hot[g]),'office',round(sum(a*b for a,b in off[g].items())/max(1,sum(off[g].values())),2))
print(why); print('lie before unmet door: playouts',close,'bot chose',chosen)
