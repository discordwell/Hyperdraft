import sys,random,time
from collections import Counter
from src.ai.hearthstone.registry import BOTS,build_match,pairings
from src.ai.hearthstone.port import *
import src.ai.hearthstone.port as P0
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=pairings(); random.Random(2).shuffle(P)
port=None
for k in range(n):
    a,b=P[k%len(P)]; m=build_match(3000+k,a,b,BOTS[level](a,k),BOTS[level](b,k+99)); f=m.game; g=f.core; port=P0.HearthPort(person=False); first={}
    for step in range(3000):
        if g.over: break
        d=port.decision(f)
        if d is None: break
        act=m.bots[d.seat].decide(f,d,port); seat=g.seat; legal=g.legal(); id=act.id
        if g.ask is None and g.phase=='main':
            foe=g.sides[1-seat]; low='low' if foe.life<=12 else 'high'
            if id.startswith('attack'):
                src,tg=[int(x) for x in id.split(':')[1:3]] if ':' in id else (0,0)
                could={x.target for x in legal if x.kind=='attack' and x.src==src}
                if foe.hero_id in could and len(could)>1:
                    c[low+' choice']+=1; c[low+' hero']+=tg==foe.hero_id
                if any(s.down for s in foe.hearth): c['into traps']+=1
            if id.startswith('end'):
                c['ends']+=1; c['ends tended']+=bool(g.sides[seat].tended); left=[x for x in legal if x.kind=='attack']; c['ends with an attack left']+=bool(left)
        port.apply(f,act)
    c['matches']+=1; c['turns']+=g.turn
print(level,dict(sorted(c.items())),round(time.time()-t),'s',flush=True)
