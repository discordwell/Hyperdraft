import sys,random,time
from collections import Counter
from src.ai.finance.registry import BOTS,build_match,pairings
from src.ai.finance.port import FinancePort,move_of
from src.engine import finance_core as C
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=pairings(); random.Random(2).shuffle(P)
for k in range(n):
    a,b=P[k%len(P)]; m=build_match(2000+k,a,b,BOTS[level](a,k),BOTS[level](b,k+99)); 
    f=m.game; port=m.port if hasattr(m,'port') else FinancePort()
    while f.winner is None:
        d=port.decision(f)
        if d is None: break
        seat=C.to_move(f); act=m.bots[d.seat].decide(f,d,port); mv=move_of(act.id)
        kind=mv[0]; phase=f.phase; me=f.seats[seat]; foe=f.seats[1-seat]
        if phase=='main' and kind=='fight':
            could=[p for p in me.floor if p.id in f.sent or f.can_attack(p)]
            h='hid' if foe.hidden else 'open'
            c[h+' attacks']+=1; c[h+' sent']+=len(f.sent); c[h+' could']+=len(could); c[h+' alone of more']+=len(f.sent)==1 and len(could)>1
            if len(f.sent)==1 and len(could)>1: c[h+' alone is weakest']+=f.attack(f.find(f.sent[0]))==min(map(f.attack,could))
        if phase=='main' and kind=='end':
            h='hid' if foe.hidden else 'open'
            could=[p for p in me.floor if f.can_attack(p)]
            if could and not f.fought: c[h+' stays home']+=1
            r=f.rate(seat); c[f'end rate{r}']+=1; c[f'end rate{r} owes']+=me.debt>0; c[f'end rate{r} debt']+=me.debt
        if phase=='block' and kind=='done':
            can=[b for b in me.floor if any(f.can_block(b,f.find(a)) for a in f.sent)]
            c['block asked']+=1; c['block some']+=bool(f.blocks)
        port.apply(f,act)
    c['matches']+=1; c['turns']+=f.turn
print(level,{k:c[k] for k in sorted(c)},round(time.time()-t),'s',flush=True)
