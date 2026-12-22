import json,collections,statistics as S,math
R=[json.loads(l) for l in open('$LEAD/reports/strong/series-mtg/series.jsonl')]
def t(name,v):
    if not v: return
    w=sum(r["won"] for r in v); m=[r["minutes"] for r in v]; print(name,f"{w} of {len(v)} ({100*w/len(v):.0f}%, +-{196*math.sqrt(max(.05,w/len(v)*(1-w/len(v)))/len(v)):.0f}); min mean {S.mean(m):.1f} median {S.median(m):.1f} longest {max(m):.1f}; calls {S.mean(sum(r['calls'].values()) for r in v):.0f}")
F=[r for r in R if r["seed"]>=300]; t("final",F); t("before",[r for r in R if r["seed"]<300])
for lo,hi in ((100,199),(200,229),(230,299)): t(f"{lo}-{hi}",[r for r in R if lo<=r["seed"]<=hi])
D=collections.defaultdict(list); P=collections.defaultdict(str)
for r in F: D[r["deck"]].append(r); P[r["deck"],r["foe"]]+="+" if r["won"] else "-"
for d,v in sorted(D.items(),key=lambda x:-sum(r["won"] for r in x[1])/len(x[1])): print(d,sum(r["won"] for r in v),"of",len(v),", ".join(f"{f} {s}" for (e,f),s in P.items() if e==d))
c=collections.Counter(r["over"]["cause"] for r in F if not r["won"]); print("lost by",c, "turns lost",S.median([r["over"]["turns"] for r in F if not r["won"]] or [0]),"won",S.median([r["over"]["turns"] for r in F if r["won"]] or [0]))
s=[r["seed"]%2 for r in F if r["won"]]; print("won in seat of even seeds",s.count(0),"odd",s.count(1))
