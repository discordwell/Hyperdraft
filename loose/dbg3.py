import sys
sys.argv=['x']; sys.path.insert(0,'~/lab/sure-mtg')
from judge import *
from src.ai.mtg import win
m=next(m for f in "012" for l in open("/tmp/sure-mtg/g1/"+f) for m in [json.loads(l)] if m["k"]==21); s,i=next((s,i) for t,s,i in m["turns"] if t==16)
for copying in (False,True):
    w=again(m,i); g=w.g; seat=w.seats[s]
    a=next(a for a in PORT.legal(g,PORT.decision(g)) if "Demonstration [modes 2]" in a.label)
    print(copying,PORT.apply(g,a).ok)
    for _ in range(12):
        if copying: g=fork(g)
        d=PORT.decision(g); it=g.stack.items
        if not it: break
        print("  ",d,[ (x.source_id,getattr(x,"card_id",None),[k for k,v in vars(x).items() if v]) for x in it])
        if d.kind in("choice","target"): r=PORT.apply(g,Action('choose:["none"]','','choose'))
        else: r=PORT.apply(g,Action("pass","","pass"))
        if not r.ok: print(r)
    print([(x.name,x.state.damage) for x in map(g.state.objects.get,g.state.zones["battlefield"].objects) if is_creature(x,g.state)])
