"""show.py GENDIR k T: the position at the start of that turn, and what Hard did in it."""
from judge import *
import glob
src,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
m=next(m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k)
s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]; print(m["a"],"v",m["b"],"seat",s,"won by",m["win"],"turn",m["T"]); print(told(w.g,seat))
for aid in m["log"][i:]:
    d=PORT.decision(w.g)
    if w.g.state.turn_number!=T and not "-a" in sys.argv: break
    lab=next((a.label for a in PORT.legal(w.g,d) if a.id==aid),aid) if d.kind not in("attack","block") else ",".join(f"{names(w.g,p.split('>')[0])}>{names(w.g,p.split('>')[1])}" for p in aid.split(":",1)[1].split(",") if p)
    print("  ","me " if d.seat==seat else "foe",d.kind,w.g.turn_manager.step.name,"|",lab); w.apply(aid)
print(told(w.g,seat))
