"""dshow.py GENDIR k t: the turn, what was played, and what the other side then did"""
from dl import *
gen,k,t=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); m=next(m for f in glob.glob(gen+"/?") for l in open(f) if (m:=json.loads(l))["k"]==k)
s,i=next((s,i) for T,s,i in m["turns"] if T==t); g=again(m,i); print(told(g,s))
for mv in m["log"][i:]:
    if g.turn>t+1 or g.over is not None: break
    mv=tup(mv); a=g.ask
    if mv!=PASS: print("  ","ME " if a.seat==s else "FOE",a.kind,say(g,mv))
    was=g.turn; D.apply(g,mv)
    if g.turn!=was and g.over is None and g.turn==t+1: print(told(g,s))
print("over",g.over,"seat",s,"cause",g.cause)
