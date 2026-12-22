import sys,json,glob
for d in sys.argv[1:]:
    if d=="-v": continue
    R=[json.loads(l) for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{")]; ts=sorted(t for r in R for t in r["ts"])
    for kind in ("win","death"):
        x=[r for r in R if r["kind"]==kind]
        if x: print(d,kind,"positions",len(x),"tries",sum(len(r["ok"]) for r in x),"ok",sum(sum(r["ok"]) for r in x),"always",sum(all(r["ok"]) for r in x),"never",sum(not any(r["ok"]) for r in x))
        if "-v" in sys.argv:
            for r in x:
                if not all(r["ok"]): print("   ",r["k"],r["t"],r["ok"],r["said"])
    print("   time p50",ts[len(ts)//2],"p99",ts[int(len(ts)*.99)],"max",ts[-3:])
