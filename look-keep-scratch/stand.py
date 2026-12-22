from api import *
import random, subprocess
G=["cats","hearthstone","mtg","yugioh","draftx","depths","scp","clankers","pokemon","finance","minecraft","kindling"]
def settle(p):
    i=p["id"]
    while p["turn"]!="you" and not p["over"]:
        s,p=call("GET",f"/api/table/{i}?since=-1&wait=20")
    return p
rng=random.Random(4); kept={}
for g in G:
    if g=="draftx": continue
    for guest in (None,"foe"):
        s,p=call("POST","/api/table",{"game":g,"seed":11,"level":"regular","guest":guest}); i=p["id"]
        code=p["guest"]["code"] if guest else None
        if guest: tool("sit",code=code,name="X"); tool("note",code=code,text="plan")
        for k in range(12 if not guest else 4):
            if not guest: p=settle(p)
            else: s,p=call("GET",f"/api/table/{i}")
            if p["over"] or p["turn"]!="you": break
            m=rng.choice([m for m in p["moves"] if not m["why_not"]])
            s,p=call("POST",f"/api/table/{i}/move",{"move":m["id"],"at":p["last"]})
        time.sleep(.2)
        if not guest: p=settle(p)
        s,p=call("GET",f"/api/table/{i}"); 
        look=tool("look",code=code)[1] if guest else None
        kept[i]=(g,guest,code,p,look)
time.sleep(1)
print("restart with other rules (log made to lead nowhere)")
subprocess.run("pkill -f 'uvicorn.*8178'; sleep 1.5",shell=True)
for i in kept:
    f=f"{D}/{i}.json"; r=json.load(open(f)); r["log"]=["no such move"]+r["log"]; open(f,"w").write(json.dumps(r))
subprocess.run(["/tmp/look-keep-scratch/restart.sh",os.environ.get("T","/tmp/look-keep"),D])
for i,(g,guest,code,p,look) in kept.items():
    t=time.time(); s,q=call("GET",f"/api/table/{i}"); dt=time.time()-t
    if s!=200: print(g,guest,s,q); continue
    diff=[k for k in p if p[k]!=q[k]]
    extra=[(x["kind"],x["label"]) for x in q["steps"][len(p["steps"]):]]
    lk="" if not guest else ("look same" if tool("look",code=code)[1]==look else "look differs")
    und=call("POST",f"/api/table/{i}/undo",{"at":q["last"]})[1]
    mv="";
    if q["turn"]=="you" and not q["over"]:
        ms=[m for m in q["moves"] if not m["why_not"]]; pv=[call("POST",f"/api/table/{i}/preview",{"move":m["id"],"at":q["last"]})[1] for m in ms[:6]]
        mv="previews ok %d/%d"%(sum(x.get("ok") is True for x in pv),len(pv)); a=call("POST",f"/api/table/{i}/move",{"move":ms[0]["id"],"at":q["last"]})[1]; mv+=" move refused=%s late=%s"%(a["refused"],a["late"])
    print(f"{g:12}{str(guest):5} {s} {dt:.2f}s differs={diff} extra={extra} {lk} undo:{und['refused']} {mv}")
