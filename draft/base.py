import sys,time,random
sys.path.insert(0,'~/wt/draft')
from src.ai.mtg import registry as R
from src.ai.core.bench import Meter, Caps
from src.ai.mtg.port import PORT
seed=int(sys.argv[1]); a,b=sys.argv[2],sys.argv[3]
m=R.build_match(seed,'mono_red_netdeck','simic_ouroboroid_netdeck',R.BOTS[a](seed,'mono_red_netdeck'),R.BOTS[b](seed+1,'simic_ouroboroid_netdeck'))
g=m.game; PORT.start(g); t=time.time(); n=0
import collections
c=collections.Counter()
while (d:=PORT.decision(g)) is not None:
    act=m.bots[d.seat].decide(g,d,PORT); n+=1; c[d.kind]+=1
    r=PORT.apply(g,act); assert r.ok,r
print(PORT.outcome(g), n, c, round(time.time()-t,1),'s')
