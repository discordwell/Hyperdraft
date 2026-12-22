import json,glob,sys
for d in sys.argv[1:]:
    t=sorted(x for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{") for x in json.loads(l).get("ts",[]))
    q=lambda p:t[min(len(t)-1,int(p*len(t)))]
    print(d,len(t),"median",q(.5),"p90",q(.9),"p99",q(.99),"p99.9",q(.999),"max",t[-1])
