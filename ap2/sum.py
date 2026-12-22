import json,glob,sys,re
from collections import Counter
R=[json.loads(l) for f in glob.glob(sys.argv[1]+"/*.jsonl") for l in open(f)]
could,used,went=Counter(),Counter(),Counter(); norm=lambda k:(lambda x:x.strip())(re.sub(r"^([^|]*)\|choose\|[^|]*\|(?:\1: )?",r"\1|choose|",k)
for r in R:
    for k,v in r.get("could",{}).items(): could[norm(k)]+=v
    for k,v in r.get("used",{}).items(): used[norm(k)]+=v
    went.update(r.get("went",{}))
print(len(R),"matches; errors",sum("error" in r for r in R),"faults",[f[:200] for r in R for f in r.get("faults",[])][:3],"cpu/move",sum(r["cpu"] for r in R)/sum(r["moves"] for r in R),"turns",sum(r["turns"] for r in R)/len(R))
W,N=Counter(),Counter()
for r in R:
    if r["decks"][0]==r["decks"][1]: continue
    for i,d in enumerate(r["decks"]): N[d]+=1; W[d]+=r["winner"]==i
print({d:f"{W[d]}/{N[d]}" for d in N})
MY=[l.split("|")[1].strip() for l in open("/tmp/ap2/table.md")]
MY=list(dict.fromkeys(MY))+["Map"]
for c in MY:
    a=[f"{k[len(c)+1:][:75]} {used[k]}/{could[k]}" for k in sorted(could) if k.startswith(c+"|") and not (c=="Map" and ("Leave" in k or "Put" in k))]
    b=[f"{k[len(c)+1:][:50]} {went[k]}" for k in sorted(went) if k.startswith(c+"|")]
    print("##",c,"; ".join(a+b))
