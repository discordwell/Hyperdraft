"""slow.py secs seed deck: where the time of `lines` goes in the slow positions of a deck."""
from lab import *
import cProfile,pstats
from src.ai.mtg.hand import sit
from src.ai.mtg import advice
secs,s0,dk=map(int,sys.argv[1:4]); rules=table_game("mtg"); end=time.time()+secs; k=0
import src.ai.mtg.advice as A
def timed(name):
    f=getattr(A,name)
    def g(*a,**kw):
        t=time.perf_counter(); r=f(*a,**kw); T[name]=T.get(name,0)+time.perf_counter()-t; return r
    setattr(A,name,g)
for n in ("_other_turns","_other_fights","_held_back","_carried_on"): timed(n)
while time.time()<end:
    k+=1; g=rules.deal(Setup("mtg",(IDS[dk],IDS[dk]),None,"hard",s0+k)).game
    bots={s:bot(s,"hard",s0+k+i,deck=IDS[dk]) for i,s in enumerate(g.state.players)}; n=0
    while (d:=PORT.decision(g)) and time.time()<end:
        n+=1
        if d.kind=="main":
            gg=fork(g); sit(gg,d.seat); T={}; t=time.perf_counter(); w=A.ways(gg,d.seat,IDS[dk],1.2,n,7); t1=time.perf_counter()-t
            t=time.perf_counter(); L=rules.lines(gg,d.seat,IDS[dk],1.2,n); t2=time.perf_counter()-t
            if t1>1.5 or t2>1.8: print("T",g.state.turn_number,"ways %.2f lines %.2f"%(t1,t2),len(w),{x:round(y,2) for x,y in T.items()},len(g.state.zones["battlefield"].objects),[len(x) for x in w])
            for x,l in zip(w,L):
                if l[-1].kind=="activate" and "Search" in l[-1].label: print("CUT",[a.id for a in l],[(q,a.id) for q,a in x])
        with uncollected(): x=bots[d.seat].decide(g,d,PORT)
        if n%12==0: gc.collect()
        PORT.apply(g,x)
