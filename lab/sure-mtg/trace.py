"""trace.py GENDIR WINDIR every: how the damage missing falls during the win search, when it finds one and when it does not"""
import sys
gen,wd,every=sys.argv[1],sys.argv[2],int(sys.argv[3]); sys.argv=['x']
from judge import *
from src.ai.mtg import win, bot as B
from dataclasses import replace
import glob,pickle
ms={m["k"]:m for f in glob.glob(gen+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))}
jobs=[]
n=0
for k in sorted(ms):
    for T,s,i in ms[k]["turns"]:
        n+=1
        if n%every==0: jobs.append((k,T,s,i,"any"))
for f in glob.glob(wd+"/?"):
    for l in open(f):
        if l.startswith("{"):
            r=json.loads(l)
            if r.get("sure"): jobs.append((r["k"],r["T"],None,None,"win"))
out=[]
for k,T,s,i,kind in jobs:
    m=ms[k]
    if s is None: s,i=next((s,i) for t,s,i in m["turns"] if t==T)
    w=again(m,i); seat=w.seats[s]; b=bot(seat,"hard",1,False); b.tier=replace(b.tier,wins=(100,6)); eye=W.Eye.of(w.g,seat); rec=[]
    def lacks(c,x,rec=rec):
        r=win.short(c,x); rec.append((round(r[0],1),c.state.pending_choice is not None)); return r
    with counted(Counter(1<<25)),uncollected():
        world=b._world(w.g)
        if win.short(world,seat)[0]<=0: continue
        h=win._hope(world,eye); t=time.perf_counter(); f=b._line(world,eye,lacks=lacks); t=time.perf_counter()-t
    if len(rec)>1: out.append((kind,k,T,bool(f),round(h,1),round(t,3),[r[0] for r in rec])); print(out[-1][:6],len(rec),flush=True)
pickle.dump(out,open("/tmp/sure-mtg/trace.p","wb"))
