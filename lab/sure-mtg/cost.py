"""cost.py GENDIR every [nodes]: what the win search and the way out cost beside the turn's own search, at the start of every so-many-th turn"""
import sys
src,every=sys.argv[1],int(sys.argv[2]); nodes=int(sys.argv[3]) if len(sys.argv)>3 else 100; sys.argv=['x']
from judge import *
from src.ai.mtg import win, bot as B
from dataclasses import replace
import glob
rows=[]; n=0; t0=time.time()
for m in sorted((m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))),key=lambda m:m["k"]):
    for T,s,i in m["turns"]:
        n+=1
        if n%every: continue
        w=again(m,i); seat=w.seats[s]; b=bot(seat,"hard",1,False); b.tier=replace(b.tier,wins=(nodes,6)); eye=W.Eye.of(w.g,seat)
        with counted(Counter(1<<25)),uncollected():
            world=b._world(w.g); a=time.perf_counter(); best=b._search(world,eye); c=time.perf_counter(); sure=win.short(world,seat)[0]<=0; f=b._line(world,eye); d=time.perf_counter()
            dead=best.value<-W.WIN/2; o=b._line(world,eye,lacks=win.exposed,hope=lambda *_:win.FAR) if dead else []; e=time.perf_counter()
        rows.append((c-a,d-c,e-d,bool(f),b._wins(best),dead,bool(o),m["k"],T))
    if time.time()-t0>200: break
q=lambda x,p: sorted(x)[min(len(x)-1,int(len(x)*p))]
for name,x in (("search",[r[0] for r in rows]),("win",[r[1] for r in rows]),("out",[r[2] for r in rows if r[5]])):
    if x: print(name,len(x),"median",round(q(x,.5),3),"p90",round(q(x,.9),3),"p99",round(q(x,.99),3),"max",round(max(x),3),"sum",round(sum(x),1))
nf=[r for r in rows if not r[3] and r[1]>0.03]; print("looked for a win and found none:",len(nf),"of",len(rows),"time",[round(r[1],2) for r in nf]); print("found",sum(r[3] for r in rows),"search won",sum(r[4] for r in rows))
print("dead",[(r[7],r[8],round(r[2],2),r[6]) for r in rows if r[5]])
