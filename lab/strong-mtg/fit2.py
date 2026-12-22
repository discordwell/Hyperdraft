"""fit2.py JUDGE FILE: Hard's own matches: the learned judge against worth alone, by turns played on."""
import json,sys,math
w=json.load(open(sys.argv[1])); R=[json.loads(l) for l in open(sys.argv[2]) if l.startswith("{")]
s=lambda z:1/(1+math.exp(-max(-30,min(30,z))))
def ch(v,j): return {"w":1.,"l":0.,"d":.5}[v] if isinstance(v,str) else j(v)
J={"learned":lambda f:s(sum(w.get(k,0)*x for k,x in f.items())),"worth":lambda f:s(f.get("worth",0)*1.0+3.5*f.get("kill",0)),"worth.7":lambda f:s(f.get("worth",0)*.7+2*f.get("kill",0)),"no cards":lambda f:s(sum(w.get(k,0)*x for k,x in f.items() if ":" not in k)),"half":lambda f:s(.5*sum(w.get(k,0)*x for k,x in f.items())+.5*(f.get("worth",0)+3*f.get("kill",0)))}
print(len(R),"positions")
for t in ("t0","t2","t4"):
    for n,j in J.items():
        P=[(min(.98,max(.02,sum(ch(v,j) for v in r[t])/len(r[t]))),r["won"]) for r in R]
        print(t,n,round(sum(-math.log(p if y else 1-p) for p,y in P)/len(P),4),"right",round(sum((p>.5)==bool(y) for p,y in P)/len(P),3))
