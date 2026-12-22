import json,random,sys
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
key=lambda r:(tuple(r["d"]),r["turn"],len(r["rows"]),json.dumps(r["rows"][:12]))
print(len(R),"matches,",len(R)-len({key(r) for r in R}),"repeated")
rng=random.Random(1)
for d in ["builder","miner","raider","compleated","horrors"]:
    M=[r for r in R if d in r["d"]]
    for name,ok in (("1-6",lambda t:t<=6),("7+",lambda t:t>6)):
        def rows(r): return [x for x in r["rows"] if r["d"][x["me"]]==d and ok(x["t"]) and x["hand"]]
        P=[(len(q),sum(not x["at"] for x in q),sum(x["lt"] for x in q),sum(not x["dug"] for x in q),sum(x["dl"] for x in q),sum(x["dl"] and x["fix"] for x in q)) for q in map(rows,M)]
        s=lambda S,i:100*sum(p[i] for p in S)/max(1,sum(p[0] for p in S))
        B=[[s(S,i) for i in (1,4)] for S in ([rng.choice(P) for _ in P] for _ in range(2000))]
        ci=lambda j:"%.1f-%.1f"%(sorted(b[j] for b in B)[50],sorted(b[j] for b in B)[1949])
        print(f"{d:11}{name:4} matches {len(M)} turns {sum(p[0] for p in P):4} | at once {s(P,1):5.1f} ({ci(0)}) light {s(P,2):5.1f} | after digging {s(P,3):5.1f} light {s(P,4):5.1f} ({ci(1)}) strike mends {s(P,5):4.1f}")
