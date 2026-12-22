import sys,random,time
sys.path.insert(0,'~/wt/scp-balance')
from src.ai.scp.bot import think,Budget
from src.ai.scp import quick
from src.cards.scp.site import SITES,CREWS,FRONT
from src.engine import scp_core as C
for b in (Budget(700,2),Budget(1500,99)):
    t=0;n=0;worst=0
    for i in range(4):
        g,c=SITES[i],CREWS[i]; s=C.deal((g.boss,list(g.cards)),(c.boss,list(c.cards)),i+5,FRONT); r=random.Random(i); k=0
        while s.over is None and k<60:
            if k%4==0:
                a=time.process_time(); m,_=think(s,s.to_move()[0],r,b); d=time.process_time()-a; t+=d;n+=1;worst=max(worst,d)
            else: m=quick.pick(s,r)
            s.do(m); k+=1
    print(b,'mean',round(t/n,3),'worst',round(worst,3),n)
