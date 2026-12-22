from dl import *
import collections
real=C.strike; st=collections.Counter(); T=collections.Counter(); memo={}
def f(u): return tuple((x.id,x.p,x.t,x.f,x.worth) for x in u)
def strike(att,able,life,my,back=None,must=(),effort=40):
    k=(f(att),f(able),life,my,None if back is None else (f(back[0]),f(back[1])),tuple(must),effort)
    t=time.perf_counter(); r=real(att,able,life,my,back,must,effort); dt=time.perf_counter()-t
    st["n"]+=1; T["all"]+=dt
    if k in memo: st["hit"]+=1; T["hit"]+=dt
    memo[k]=1; return r
C.strike=strike; end=time.time()+40; k=0; tot=0
while time.time()<end:
    k+=1; a,b=pairs[k%len(pairs)]; g=deal(12000+k,a,b); bots=[seatbot(P,s,"hard",k+7*s) for s in (0,1)]
    while g.over is None and g.ask is not None and g.turn<80:
        memo.clear(); s=g.ask.seat; t=time.perf_counter(); m=bots[s].move(g); tot+=time.perf_counter()-t; D.apply(g,m)
print(dict(st),{k:round(v,1) for k,v in T.items()},"of",round(tot,1))
