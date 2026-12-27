import sys,random,time
from collections import Counter
from src.ai.scp.registry import BOTS,build_match,pairings
from src.ai.scp.port import *
import src.ai.scp.port as P0
from src.engine import scp_core as C
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=pairings(); random.Random(2).shuffle(P); port=P0.PORT
for k in range(n):
    a,b=P[k%len(P)]; m=build_match(4000+k,a,b,BOTS[level](a,k),BOTS[level](b,k+99)); f=m.game; s=f.site if hasattr(f,'site') else f.core
    seen=None
    for step in range(4000):
        if s.over: break
        d=port.decision(f)
        if d is None: break
        act=m.bots[d.seat].decide(f,d,port); seat,kind=s.to_move()
        if kind=='main' and seat==C.THIEVES and seen!=s.turn:
            seen=s.turn; hit=set(); start={p:(len(s.cells[p].doors),s.cells[p].heat) for p in s.laid()}
            for p in s.laid():
                cell=s.cells[p]; age=min(2,(s.turn-cell.laid)//2); mon=s.cards[cell.card].kind==C.MONSTER
                if cell.card not in s.seen:
                    c[f'lies {("fresh","old1","old2")[age]} h{min(cell.heat,4)} n']+=1; c[f'lies {("fresh","old1","old2")[age]} h{min(cell.heat,4)} mon']+=mon
        before=s.run
        kind0=act.kind if hasattr(act,'kind') else ''
        if kind=='press':
            c['press n']+=1; top=s.asks[-1]; pl=top[3][0][1]; mon=s.cards[s.cells[pl].card].kind==C.MONSTER; pays=str(act.id).split(':')[-1]; c[f'press mon={mon} {act.id if False else ""}']+=1
            money=s.money[0]
        flags0=set(x for x in s.once if isinstance(x,tuple) and x[0]=='ran')
        port.apply(f,act)
        if kind=='press': c[f'press mon={mon} paid']+=s.money[0]<money
        if seat==C.THIEVES and kind=='main' and not s.over:
            new=set(x for x in s.once if isinstance(x,tuple) and x[0]=='ran')-flags0
            for _,p in new: hit.add(p)
            if s.turn!=seen or (hasattr(act,'id') and 'end' in str(act.id)):
                for p,(dd,h) in start.items():
                    g=f'doors{min(dd,2)} h{min(h,3)}'; c['cell '+g+' n']+=1; c['cell '+g+' hit']+=p in hit
                c['turns']+=1; c['turns office']+=0 in hit; start={}
    c['matches']+=1
print(level,round(time.time()-t),'s')
for k in sorted(c): print(k,c[k])
