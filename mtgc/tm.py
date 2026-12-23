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


import importlib; FK=importlib.import_module("src.ai.core.fork"); from src.ai.mtg import port as PP, combat as CC
acc=collections.Counter(); cnt=collections.Counter()
def wrap(o,n,label=None):
    f=getattr(o,n); label=label or n
    def g(*a,**k):
        t=time.perf_counter()
        try: return f(*a,**k)
        finally: acc[label]+=time.perf_counter()-t; cnt[label]+=1
    setattr(o,n,g)
wrap(FK,"_loads"); wrap(FK,"_dumps"); PS=type(w.priority_system); wrap(PS,"get_legal_actions"); wrap(PP,"priority_actions"); wrap(PP.MTGPort,"apply"); wrap(W,"value"); wrap(CC,"plan_attack"); wrap(CC,"plan_blocks"); wrap(BB.Bot,"_search"); wrap(BB._Light,"_turn"); wrap(BB._Light,"_answer"); wrap(BB._Light,"_attack"); wrap(BB._Light,"_block"); wrap(BB._Light,"prospect"); wrap(PP,"_advance"); wrap(PP,"_take"); wrap(BB,"_shape"); wrap(BB._Light,"_settle"); wrap(BB._Light,"_moves")
t=time.perf_counter(); [lap() for _ in range(5)]; print("all %.1f ms each"%(200*(time.perf_counter()-t)))
for k,v in acc.most_common(): print(f"{k:20} {200*v:7.1f} ms  {cnt[k]/5:.0f} calls")
