import sys
from dl import *
from src.ai.draft import sure
gen="/tmp/sure-draft/g1"
for x in sys.argv[1:]:
    k,t=map(int,x.split(",")); m=next(m for f in glob.glob(gen+"/?") for l in open(f) if (m:=json.loads(l))["k"]==k); s,i=next((s,i) for T,s,i in m["turns"] if T==t); g=again(m,i)
    print("==",k,t); print(told(g,s)[:900])
    mind=B.Mind(g,s,B.LEVELS["hard"],random.Random(1)); line=mind.plan(); print("plan",[say(g,v) for v in line],"lines",len(mind.lines),"nodes",mind.nodes)
    seen=set(); n=0
    for v,way,end in sorted(mind.lines,key=lambda e:-e[0]):
        q=B.signature(end)
        if q in seen: continue
        seen.add(q); n+=1; t0=time.perf_counter(); d=sure.dies(end,s,400,lambda:False); d2=dead(end,s,4000)
        if n<=6 or d is not True: print("  ",n,round(v,1),[say(g,z) for z in way],"dies",d,d2,round(time.perf_counter()-t0,2))
        if n>60: break
