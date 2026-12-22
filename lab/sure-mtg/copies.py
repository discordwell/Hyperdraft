"""copies.py GENDIR lane lanes: each recorded match again with the game copied before every move, as the table does; the first place where it differs."""
from judge import *
import glob
src,lane,lanes=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ms=sorted((json.loads(l) for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{")),key=lambda m:m["k"]); n=0
uncollected().__enter__()
for m in ms[lane::lanes]:
    a=Watched(m["seed"],m["a"],m["b"]); b=Watched(m["seed"],m["a"],m["b"]); n+=1
    for i,aid in enumerate(m["log"]):
        b.g=fork(b.g); d=PORT.decision(a.g); before=told(a.g,a.seats[0]); lab=next((x.label for x in PORT.legal(a.g,d) if x.id==aid),aid) if d.kind not in("attack","block","choice","target") else d.kind
        ra=a.apply(aid); rb=b.apply(aid); x,y=shape(a.g,a.seats[0]),shape(b.g,b.seats[0])
        if ra.ok!=rb.ok or x!=y:
            last=[l for l in m["log"][max(0,i-6):i+1]]; print(m["k"],i,"turn",a.g.state.turn_number,lab,rb.reason,[names(a.g,q.split(":")[1].split("|")[0]) for q in last if q.startswith(("cast","act"))]); 
            for p,q in zip(told(a.g,a.seats[0]).split("\n"),told(b.g,a.seats[0]).split("\n")):
                if p!=q: print("   real",p[:300]); print("   copy",q[:300])
            break
        if i%10==0: gc.collect()
print("matches",n)
