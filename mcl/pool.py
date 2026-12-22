import json, sys
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
D=("builder","miner","raider","compleated","horrors"); print(len(R),"matches")
def row(T):
    n=len(T); p=lambda k: 100*sum(map(k,T))/n; se=lambda v:(v*(100-v)/n)**.5
    b=[p(lambda x: not x["at"]),p(lambda x: not x["at"] and x["lt"]),p(lambda x: not x["at"] and not x["dug"]),p(lambda x: x["dl"]),p(lambda x: not x["at"] and not x["dug"] and x["fix"]),p(lambda x: not x["played"])]
    return f"{n:5d} | "+"  ".join(f"{v:5.1f}" for v in b)+f"   (+-{2*se(b[3]):.1f} on light)"
for name,ok in (("1-6",lambda t:t<=6),("7+",lambda t:t>6),("9-12",lambda t:9<=t<=12)):
    print(f"match turns {name}: turns | nothing at once, of it light | nothing even after digging, of it light, strike mends | none played")
    for d in D:
        T=[x for r in R for x in r["rows"] if r["d"][x["me"]]==d and x["hand"] and ok(x["t"])]
        print(f"  {d:11s}",row(T))
for d in D:
    M=[[x for x in r["rows"] if r["d"][x["me"]]==d] for r in R if d in r["d"]]
    print(d, f"in a match: {sum(sum(x.get('dl',0) for x in m) for m in M)/len(M):.2f} turns shut out by light alone; matches with two or more: {100*sum(sum(x.get('dl',0) for x in m)>=2 for m in M)/len(M):.0f}% of {len(M)}")
