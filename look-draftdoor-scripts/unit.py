import sys,time,random,tracemalloc,json
sys.path.insert(0,"/tmp/look-draftdoor")
from src.ai.draft.run import *
from src.table.drafting import Chair
from src.table.guest import Guest,new_code
from src.ai.draft.drafter import best_deck
def mk(i): return Drafting(Run(f"{i:016x}",i,"hard",guest=Guest(new_code()).kept()))
mk(0)
tracemalloc.start(); a=tracemalloc.get_traced_memory()[0]; t=time.perf_counter()
L=[mk(i) for i in range(1,101)]
print("ms per Drafting (traced)",(time.perf_counter()-t)*10,"KB each",(tracemalloc.get_traced_memory()[0]-a)/100/1024); tracemalloc.stop()
t=time.perf_counter(); [mk(i) for i in range(50)]; print("ms per Drafting",(time.perf_counter()-t)*20)
d=L[0]; c=Chair(d,Guest("X"))
t=time.perf_counter(); c.report(True); print("report pick1 ms",(time.perf_counter()-t)*1e3)
while d.phase=="pick":
    if len(d.run.picks)==20:
        t=time.perf_counter(); c.report(True); print("report pick20 ms",(time.perf_counter()-t)*1e3)
        n=d.pod.pack[0]; 
        for k in (1,40,1000,6000,12000):
            t=time.perf_counter(); r=c.attempt([n]*k); print("attempt",k,"names: s",time.perf_counter()-t,"answer",len(r))
    d.pick(eyes_pick(d) if 0 else sorted(d.pod.pack)[:min(2,len(d.pod.pack))])
t=time.perf_counter(); c.report(True); print("report build ms",(time.perf_counter()-t)*1e3)
t=time.perf_counter(); d.page(); print("page build ms",(time.perf_counter()-t)*1e3)
print("run json KB",len(json.dumps(d.run.kept()))/1024, "pool",len(d.pool))
for mv in (["pair:WU"]*60,["lands:W17"],["lands:W17","out:"+d.run.deck["spells"][0],"in:"+d.run.deck["spells"][0]],["lands:W"+"9"*5000],["lands:W40 U40 B40 R40 G40"],
           ["in:"+n for n in d.pool]+["lands:W0"],["lands:W40"]+["out:"+n for n in d.run.deck["spells"]]):
    t=time.perf_counter()
    try: r=c.make(mv); r=(len(r[0]),r[1])
    except Exception as e: r=repr(e)[:200]
    print(str(mv)[:60],"->",r,f"{(time.perf_counter()-t)*1e3:.0f} ms", len(d.run.deck["spells"]),d.run.deck["lands"])
    try: c.report(True); d.page()
    except Exception as e: print("   REPORT BREAKS",repr(e))
