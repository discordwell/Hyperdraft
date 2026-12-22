import json,collections,math
R=[json.loads(l) for l in open('~/lab/strong-mtg/mull2.jsonl')]
def show(name,v):
    d=[r["k"]-r["m"] for r in v]; n=len(v); print(name,n,"keep %.0f%% mull %.0f%%"%(100*sum(r["k"] for r in v)/n,100*sum(r["m"] for r in v)/n),"diff %+.0f +-%.0f"%(100*sum(d)/n,196*math.sqrt(sum(x*x for x in d)/n/n)))
show("all",R)
for f in (lambda r:r["why"],lambda r:(r["why"],r["lands"]),lambda r:(r["why"],r["me"]),lambda r:r["deck"],lambda r:("cheap",r["cheap"])):
    G=collections.defaultdict(list)
    for r in R: G[f(r)].append(r)
    for k in sorted(G,key=str):
        if len(G[k])>=15: show(k,G[k])
