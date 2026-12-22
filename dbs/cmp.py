import sys,random,time; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/db')
import combat_old as O
from src.ai.draft import combat as N
class U: pass
r=random.Random(3)
bits=[N.FLY,N.REACH,N.FIRST,N.DOUBLE,N.DEATH,N.TRAMPLE,N.LINK,N.MENACE,N.SAFE,N.FREE,N.WATCH]
def mk(i):
    u=U(); u.id=f'c{i}'; u.p=r.randint(0,6); u.t=r.randint(1,6); u.f=0
    for b in bits:
        if r.random()<.1: u.f|=b
    u.worth=u.p+.6*u.t+r.random(); return u
bad=0; to=tn=0
for n in range(6000):
    att=[mk(i) for i in range(r.randint(1,6))]; able=[mk(i+20) for i in range(r.randint(0,6))]; L=r.randint(1,20); M=r.randint(1,20)
    back=([mk(i+40) for i in range(r.randint(0,4))],able and att)
    t=time.perf_counter(); a=O.best_blocks(att,able,L,M); s=O.strike(att,able,L,M,back,effort=8); to+=time.perf_counter()-t
    t=time.perf_counter(); b=N.best_blocks(att,able,L,M); q=N.strike(att,able,L,M,back,effort=8); tn+=time.perf_counter()-t
    same=abs(a.cost-b.cost)<1e-6 and a.blocks==b.blocks and a.through==b.through and a.link==b.link and a.lost==b.lost and a.killed==b.killed and abs(s[0]-q[0])<1e-6 and [u.id for u in s[1]]==[u.id for u in q[1]]
    bad+=not same
print('different',bad,'old',round(to,2),'new',round(tn,2))
