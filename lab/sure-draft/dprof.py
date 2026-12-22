"""dprof.py secs seed: Hard with itself: how long each part of a move takes"""
from dl import *
from src.ai.draft import sure
import collections
acc=collections.defaultdict(list); cur={}
def wrap(o,n,key):
    f=getattr(o,n)
    def g(*a,**k):
        t=time.perf_counter(); r=f(*a,**k); cur[key]=cur.get(key,0)+time.perf_counter()-t; return r
    setattr(o,n,g)
wrap(sure,"winning","winning"); wrap(sure,"dies","dies"); wrap(B.Mind,"plan","plan"); wrap(B.Mind,"ranked","ranked"); wrap(B.Mind,"attack","mind.attack"); wrap(B.Mind,"answer","answer")
secs,s0=int(sys.argv[1]),int(sys.argv[2]); end=time.time()+secs; k=0; rows=[]
while time.time()<end:
    k+=1; a,b=pairs[k%len(pairs)]; g=deal(1000*s0+k,a,b); bots=[seatbot(P,s,"hard",1000*s0+k+7*s) for s in (0,1)]; last=None
    while g.over is None and g.ask is not None and g.turn<80:
        s=g.ask.seat
        if last!=s: bots[s].patience.begin()
        last=s; cur.clear(); kind=g.ask.kind; t=time.perf_counter(); m=bots[s].move(g); rows.append((time.perf_counter()-t,kind,dict(cur))); D.apply(g,m)
rows.sort(key=lambda r:-r[0]); n=len(rows); print(n,"p99",round(rows[n//100][0],3)); top=rows[:n//50]
print("top 2% kinds",collections.Counter(r[1] for r in top)); tot=collections.Counter()
for r in rows:
    for q,v in r[2].items(): tot[q]+=v
print("all: total",round(sum(r[0] for r in rows),1),{q:round(v,1) for q,v in tot.items()})
tot=collections.Counter()
for r in top:
    for q,v in r[2].items(): tot[q]+=v
print("top: total",round(sum(r[0] for r in top),1),{q:round(v,1) for q,v in tot.items()})
