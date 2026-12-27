"""bop.py level n seed: Nine Fires, of every card the first thing the computer does with it out of the hand: burn or play, on which own turn, and did that seat win"""
import sys,random,time,json
from collections import Counter,defaultdict
from src.ai.hearthstone.registry import BOTS,build_match,pairings
import src.ai.hearthstone.port as P0
level,n,s0=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); t=time.time(); P=pairings(); random.Random(2).shuffle(P); out=defaultdict(list)
for k in range(n):
    if time.time()-t>540: break
    a,b=P[(k+s0)%len(P)]; m=build_match(s0*100+k,a,b,BOTS[level](a,k),BOTS[level](b,k+99)); f=m.game; g=f.core; port=P0.HearthPort(person=False); first={}
    for step in range(3000):
        if g.over: break
        d=port.decision(f)
        if d is None: break
        act=m.bots[d.seat].decide(f,d,port); seat=g.seat; id=act.id.split(':')
        if g.ask is None and g.phase=='main' and id[0] in('burn','play'):
            c=next((c for c in g.sides[seat].hand if c.id==int(id[1])),None)
            if c: first.setdefault((seat,c.key),(id[0],(g.turn+1)//2))
        port.apply(f,act)
    for (s,key),(what,turn) in first.items(): out[key].append((what,turn,int(g.winner==s) if hasattr(g,'winner') else -1))
json.dump(out,open(f'~/lab/ask15b/bop-{level}-{s0}.json','w')); print(level,k+1,round(time.time()-t),'s')
