import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *; from flood import st
from concurrent.futures import ThreadPoolExecutor as P
def loop(k):
    s,p=http("POST","/api/table",{"game":"draft","level":"regular","seed":k}); i=p["id"]; n=0
    for _ in range(12):
        p=http("GET",f"/api/table/{i}?since=9999&wait=5")[1]
        if p["turn"]=="you" and p["moves"]: break
    end=time.time()+20
    pass
    while time.time()<end:
        mv=[m for m in p["moves"] if not m["why_not"]]
        if not mv: break
        good=[m for m in mv if m["id"].startswith('["land"')] or mv
        p=http("POST",f"/api/table/{i}/move",{"move":good[0]["id"],"at":p["last"]})[1]
        if p["undo"]["can"]:
            p=http("POST",f"/api/table/{i}/undo",{"at":p["last"]})[1]; n+=1
        elif p["turn"]!="you":
            p=http("GET",f"/api/table/{i}?since={p['last']}&wait=5")[1]
    return i,n,p["last"]
a=st(); t=time.time()
with P(6) as ex: r=list(ex.map(loop,range(6)))
b=st(); el=time.time()-t
print(r); print(f"{el:.0f}s: RSS +{b[0]-a[0]:.0f} MB, disk +{(b[2]-a[2])/1024:.1f} MB, cpu {b[1]-a[1]:.0f}s")
