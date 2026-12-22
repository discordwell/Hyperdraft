import sys,json,glob,math
R=[json.loads(l) for d in sys.argv[1:] for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{")]; w=[r["win"] for r in R]; n=w.count("new"); o=w.count("old"); N=n+o
print("matches",len(R),"new",n,"old",o,"none",len(R)-N,"new wins %.1f%% +-%.1f"%(100*n/N,196*math.sqrt(n*o/N/N/N)),"turns",sum(r["T"] for r in R)/len(R))
for who in ("new","old"):
    t=sorted(x for r in R for x in r["ts"][who]); print(who,len(t),"moves p50",t[len(t)//2],"p90",t[int(len(t)*.9)],"p99",t[int(len(t)*.99)],"p99.9",t[int(len(t)*.999)],"max",t[-3:],"sum/match",round(sum(t)/len(R),2))
