import json,glob,sys,math
R=[json.loads(l) for d in sys.argv[1:] for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{")]
v=[r for r in R if r["win"]]; n=len(v); w=sum(r["win"]=="new" for r in v); print("matches",n,"new won",w,f"{w/max(n,1):.3f} +-{1.96*math.sqrt(.25/max(n,1)):.3f}","none",len(R)-n,"bad",[r["bad"] for r in R if r["bad"]][:5],"mb",max(r["mb"] for r in R))
for q in("old","new"):
    t=sorted(x for r in R for x in r["ts"][q]); p=lambda f:t[min(len(t)-1,int(f*len(t)))]; print(q,len(t),"mean",round(sum(t)/len(t),3),"median",p(.5),"p90",p(.9),"p99",p(.99),"p99.9",p(.999),"slowest",t[-4:])
