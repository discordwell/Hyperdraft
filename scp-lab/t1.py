import sys,time,random; sys.path.insert(0,'~/scp-lab')
import qk; from qk import *; from src.ai.scp import bot as B
for lvl in ('regular','hard'):
    r=random.Random(3); g,h=SITES[0],CREWS[3]; s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),5,FRONT); T=[]; n=0
    t0=time.time()
    while s.over is None and time.time()-t0<25:
        t=time.time(); m,_=B.think(s,s.to_move()[0],r,B.LEVELS[lvl]); T.append(time.time()-t); s.do(m); n+=1
    T.sort(); print(lvl,n,'moves',s.turn,s.over,'median',round(T[n//2],3),'p90',round(T[int(n*.9)],3),'max',round(T[-1],3))
