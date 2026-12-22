import json,glob,sys
d=sys.argv[1]; R=[json.loads(l) for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{")]
done=[r for r in R if "done" in r]; D=[r for r in R if "idle" in r and not r["sure"]]
mp=lambda x: x and any("Map" in l for l in (x[0] if isinstance(x[0],list) else []))
A=[r for r in D if r["averted"]]
print("matches",len(done),"turns",sum(r["turns"] for r in done),"| ended dead in the match",sum(bool(r["real"]) for r in D),"| dead if idle",sum(bool(r["idle"]) for r in D),"| a line averts it",len(A),"of those Hard ended dead",sum(bool(r["real"]) for r in A),"| dead by its own doing (idle not)",sum(bool(r["real"]) and not r["idle"] for r in D),"max mb",max(r["mb"] for r in done))
if "-v" in sys.argv:
    for r in sorted(A,key=lambda r:r["k"]):
        if r["real"]: print(r["k"],"T",r["T"],"lost" if r["lost"] else "lived","| real",str(r["real"])[:260],"| idle",bool(r["idle"]),"| line"," ; ".join(l[1] for l in r["line"])[:260])
