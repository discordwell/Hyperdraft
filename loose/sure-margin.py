import sys,random,time,json,glob; sys.path[:0]=["~/lab/sure-mtg"]
from lab import *
import importlib.util
sp=importlib.util.spec_from_file_location("src.ai.mtg.combat_before","/tmp/sure-keep/combat_before.py"); old=importlib.util.module_from_spec(sp); sys.modules["src.ai.mtg.combat_before"]=old; sp.loader.exec_module(old)
SC=W.SCORE; bad=n=0; to=tn=0; worst=[]
# real boards: every 40th decision of the recorded matches, both sides as attacker
ms=sorted((json.loads(l) for f in glob.glob("/tmp/sure-mtg/g1/?") for l in open(f) if l.startswith("{")),key=lambda m:m["k"])
end=time.time()+150
for m in ms:
    w=Watched(m["seed"],m["a"],m["b"])
    for j,aid in enumerate(m["log"]):
        w.apply(aid)
        if j%25 or j<60: continue
        for seat in w.seats:
            s=C.snapshot_of(w.g,seat); s=C._next_turn(s,(),C.resolve(s,(),()))
            for life in (None,6):
                q=s if life is None else __import__("dataclasses").replace(s,life=tuple((p,min(x,life)) for p,x in s.life))
                t=time.perf_counter(); a=old._margin(q,SC); t1=time.perf_counter(); b=C._margin(q,SC); t2=time.perf_counter(); n+=1; to+=t1-t; tn+=t2-t1; worst.append((round(t1-t,2),round(t2-t1,3)))
                if a!=b: bad+=1; print("DIFF",m["k"],j,a,b)
    if time.time()>end: break
print(n,"boards, different",bad,"old time",round(to,1),"new",round(tn,1),sorted(worst)[-5:],"new worst",max(x[1] for x in worst))
