"""read.py NAME FILES...: Goat Control's share, dead cards and the rest, each with its margin."""
import json,math,sys
from collections import defaultdict
def pm(k,n): p=k/n if n else 0; return f"{100*p:.1f}±{196*math.sqrt(p*(1-p)/n):.1f}({n})" if n else "-"
def ratio(xy):
    a,b=sum(x for x,_ in xy),sum(y for _,y in xy); r=a/b
    return f"{100*r:.1f}±{196*math.sqrt(sum((x-r*y)**2 for x,y in xy))/b:.1f}"
rows=[json.loads(l) for f in sys.argv[2:] for l in open(f)]
rows=[r for r in rows if r["w"] is not None]
m=[]
for r in rows:
    s=int(r["b"]=="goat"); m.append((r["a"] if s else r["b"], r["w"]==s, r["eyes"][s], r["turn"], r["eyes"][1-s], s))
print("==",sys.argv[1],len(m))
per=defaultdict(list)
for x in m: per[x[0]].append(x)
for f,v in sorted(per.items()): print("  ",f,pm(sum(x[1] for x in v),len(v)), "begins",pm(sum(x[1] for x in v if x[5]==0),sum(x[5]==0 for x in v)),"second",pm(sum(x[1] for x in v if x[5]),sum(x[5] for x in v)))
ps=[sum(x[1] for x in v)/len(v) for v in per.values()]
print("   mean of four %.1f ±%.1f"%(100*sum(ps)/4,196*math.sqrt(sum(p*(1-p)/len(v) for p,v in zip(ps,per.values())))/4))
print("   dead", ratio([(sum(c[2] for c in x[2]["cards"]),sum(c[1] for c in x[2]["cards"])) for x in m]))
n=len(m)
print("   held 3 turns+, never playable",pm(sum(any(c[1]>=3 and c[2]==c[1] for c in x[2]["cards"]) for x in m),n))
print("   first hand no monster",pm(sum(not x[2]["first"] for x in m),n))
b=[x for x in per["burn"] if len(x[2]["turns"])>=4]
print("   burn: never an attack",pm(sum("A" not in x[2]["turns"] for x in b),len(b)))
for f,v in sorted(per.items())+[("all",m)]:
    print("   turns",f," | ".join(f"{lo}-{hi} {pm(sum(x[1] for x in v if lo<=x[3]<=hi),sum(lo<=x[3]<=hi for x in v))}" for lo,hi in ((1,11),(12,15),(16,17),(18,150))))
if "came" in m[0][2]:
    for g in sorted({c for x in m for c in x[2]["came"]}):
        h=[x for x in m if g in x[2]["came"]]; print("   came",g,pm(len(h),n),"won then",pm(sum(x[1] for x in h),len(h)))
    print("   at least one great one",pm(sum(bool(x[2]["came"]) for x in m),n))
for d in ("Metamorphosis","Black Luster Soldier - Envoy of the Beginning","Exiled Force","Mystic Tomato","Monster Reborn"):
    c=[c for x in m for c in x[2]["cards"] if c[0]==d]
    if c: print("   dead turns of",d,"%.0f of 100"%(100*sum(k[2] for k in c)/sum(k[1] for k in c)))
