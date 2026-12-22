import sys,time,random
sys.path.insert(0,'~/wt/scp-balance')
from src.ai.scp import value,quick
from src.cards.scp.site import *
from src.engine import scp_core as C
g,c=SITES[1],CREWS[1]; s=C.deal((g.boss,list(g.cards)),(c.boss,list(c.cards)),5,FRONT); r=random.Random(1)
for _ in range(60): s.do(quick.pick(s,r))
t=time.perf_counter()
for _ in range(2000): value.guards_chance(s)
print((time.perf_counter()-t)/2000*1e6,'us')
