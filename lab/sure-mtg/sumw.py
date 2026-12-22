import json,glob,sys
d=sys.argv[1]; R=[json.loads(l) for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{")]
done=[r for r in R if "done" in r]; W=[r for r in R if "sure" in r]; [r.update(sure=False) for r in W if r["sure"] and any("Map" in l[1] for l in r["line"])]; S=[r for r in W if r["sure"]]; M=[r for r in S if not r["won"]]
print("matches",len(done),"turns",sum(r["turns"] for r in done),"sure",len(S),"won",len(S)-len(M),"missed",len(M),"| won without a sure win",sum(r["won"] and not r["sure"] for r in W),"max mb",max([r["mb"] for r in done] or [0]))
by={}
for r in S: n=sum(not l[1].startswith("choose") for l in r["line"]); by.setdefault(min(n,5),[0,0]); by[min(n,5)][0]+=1; by[min(n,5)][1]+=r["won"]
print("by moves before the attack: {moves: (turns, won)}",dict(sorted(by.items())))
print("nodes the judge used",sorted(r["nodes"] for r in S))
if "-v" in sys.argv:
    for r in sorted(M,key=lambda r:r["k"]): print(r["k"],"T",r["T"],"first",r["first"],"m",r["m"],"n",r["nodes"],"|"," ; ".join(l[1] for l in r["line"]),"|",len(r["at"]),"attack",r["at"][:9])
