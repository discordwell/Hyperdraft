import sys; k,t=int(sys.argv[1]),int(sys.argv[2]); gen=sys.argv[3] if len(sys.argv)>3 else "/tmp/sure-draft/g1"; sys.argv=['x','0','1',gen]
from dcount import *
m=next(m for f in glob.glob(gen+"/?") for l in open(f) if (m:=json.loads(l))["k"]==k); s,i=next((s,i) for T,s,i in m["turns"] if T==t); g=again(m,i); w=blanked(g,s)
print(told(g,s)); print("known",[g.obj[x].card.name for x in g.known[s] if x in g.obj])
v=averted(w,s); print("way",[say(w,x) for x in v[0]],v[1]) if v else print("none")
if v:
    # replay the way
    h=w
    for mv in v[0]: h=after(h,mv)
    e=rest(h,s,v[1],None); print("END of my turn"); print(told(e,s)); print("dead",dead(e,s,8000), "threat",threat(e,s))
