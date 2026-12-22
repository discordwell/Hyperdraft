import json,sys,math,collections
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
w=sum(r["won"]==r["new"] for r in R); n=sum(r["won"]>=0 for r in R)
print(len(R),"matches, new wins",w,"of",n, f"{100*w/n:.1f}% +-{100*1.96*math.sqrt(.25/n):.1f}")
s=[sum(r["spent"][k] for r in R)/sum(r["n"][k] for r in R) for k in(0,1)]; print("ms a move new %.1f old %.1f"%(1000*s[0],1000*s[1]), "illegal", sum(r["bad"] for r in R))
pairs=collections.defaultdict(list)
for r in R: pairs[r["k"]].append(r["won"])
d=[v for v in pairs.values() if len(v)==2]; print("deals that ended differently by who sits where:", sum(a!=b for a,b in d),"of",len(d), "| new both", sum(1 for k,v in pairs.items() if len(v)==2 and all(r["won"]==r["new"] for r in R if r["k"]==k)), "old both", sum(1 for k,v in pairs.items() if len(v)==2 and all(r["won"]!=r["new"] for r in R if r["k"]==k)))
