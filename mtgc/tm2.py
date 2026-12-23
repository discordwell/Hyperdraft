import os,sys; sys.path.insert(0,"/tmp/mtgc"); 
from lab import *
import collections
from src.ai.core.fork import Mold,fork_for_seat
from src.ai.mtg import bot as BB, ahead
import cProfile,pstats
m=R.build_match(930000,pick("jeskai"),pick("simic"),R.BOTS["regular"](1,pick("jeskai")),R.BOTS["regular"](2,pick("simic"))); g=m.game; PORT.start(g); seats=list(m.bots)
b={s:BB.Bot(s,"regular",random.Random(1)) for s in seats}
while (d:=PORT.decision(g)) and not (g.state.turn_number>=10 and d.kind=="main"): PORT.apply(g,b[d.seat].decide(g,d,PORT))
w=fork_for_seat(g,d.seat,PORT,random.Random(1))
def T(f,n=30):
    t=time.perf_counter(); [f() for _ in range(n)]; return 1000*(time.perf_counter()-t)/n
off=uncollected(); off.__enter__()
print("mold %.2f ms"%T(lambda: Mold(w))); mo=Mold(w); print("cast %.2f"%T(mo.cast)); print("legal %.2f"%T(lambda: PORT.legal(w,d)));
from src.ai.mtg import worth as W
e=W.Eye.of(w,d.seat); print("value %.2f"%T(lambda: W.value(w,e))); print("log",len(w.state.event_log),"objects",len(w.state.objects),"interceptors",len(w.state.interceptors))
c=[0]; oc=Mold.__init__
def lap(): return ahead.chance_after(mo.cast(),{p:BB._Light(p,random.Random(1),lambda:False) for p in seats},d.seat,lambda:False)
print("playing on %.1f"%T(lap,10))



import gc as G
T0=[0,0,0]
def cb(ph,info):
    if ph=="start": T0[0]=time.perf_counter()
    else: T0[1]+=time.perf_counter()-T0[0]; T0[2]+=1
G.callbacks.append(cb)
def let_go(world):
    st=world.state
    for o in list(st.objects.values()): vars(o).clear() if hasattr(o,"__dict__") else None
    for part in list(vars(world).values()):
        if type(part).__module__.startswith("src.engine") and hasattr(part,"__dict__") and part is not st: vars(part).clear()
    vars(st).clear(); vars(world).clear()
for mode in (0,1):
    G.collect(); c0=G.get_count(); 
    a=[mo.cast() for _ in range(5)]; n0=G.get_count()[0]
    if mode:
        for x in a: let_go(x)
    a=x=None; t=time.perf_counter(); left=G.collect(); print("mode",mode,"5 copies",n0,"objects; left for the collector",left,"%.1f ms"%(1000*(time.perf_counter()-t)))
t=time.perf_counter(); y=[mo.cast() for _ in range(20)]; t=time.perf_counter(); [let_go(x) for x in y]; x=None; y=None; print("let go %.2f ms each"%(50*(time.perf_counter()-t)))
T0[1:]=[0,0]; t=time.perf_counter(); [lap() for _ in range(20)]; print("lap %.1f ms of which collecting %.1f (%d times)"%(50*(time.perf_counter()-t),50*T0[1],T0[2]))
old=BB._Light._search
def search(self,world,eye,looked=None):
    seen=[]; best=old(self,world,eye,seen)
    for n in seen:
        if n.world is not world: let_go(n.world)
    return best
BB._Light._search=search
T0[1:]=[0,0]; t=time.perf_counter(); [lap() for _ in range(20)]; print("with let go: lap %.1f ms of which collecting %.1f (%d times)"%(50*(time.perf_counter()-t),50*T0[1],T0[2]))
