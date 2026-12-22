import json,glob,sys
for d in sys.argv[1:]:
    if d=="-v": continue
    R=[json.loads(l) for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{") and '"kind"' in l]
    for kind in("win","death"):
        v=[r for r in R if r["kind"]==kind]
        if not v: continue
        pos={}; [pos.setdefault((r["k"],r["T"]),[]).append(r["ok"]) for r in v]; t=sorted(x for r in v for x in r["ts"]); q=lambda p:t[min(len(t)-1,int(p*len(t)))]
        print(d,kind,"positions",len(pos),"tries",len(v),"ok",sum(bool(r["ok"]) for r in v),"| always",sum(all(x) for x in pos.values()),"never",sum(not any(x) for x in pos.values()),"none",sum(r["ok"] is None for r in v),"| move median",q(.5),"p99",q(.99),"max",t[-3:])
        if "-v" in sys.argv:
            for p,x in sorted(pos.items()):
                if not all(x): print("   ",p,x,"; ".join(next(r["said"] for r in v if (r["k"],r["T"])==p and not r["ok"]))[:300])
