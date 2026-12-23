import json,subprocess,sys
def req(path,body=None):
    c="curl -s http://127.0.0.1:8971"+path+(" -H 'Content-Type: application/json' -d '%s'"%json.dumps(body) if body is not None else "")
    return json.loads(subprocess.run(["ssh","-F","$WORKERS","worker1",c],capture_output=True,text=True).stdout)
t=req("/api/table",{"game":"minecraft","level":"regular","seed":127,"deck":"raider","foe_deck":"miner"})
i=t["id"]; s=req("/api/table/"+i); print(list(s)); ms=s.get("moves") or []
e=[m for m in ms if m.get("kind")=="end_turn"][0]; print(e)
r=req(f"/api/table/{i}/move",{"move":e["id"],"at":len(s["steps"])-1}) ; print(str(r)[:200])
import time; time.sleep(3); s=req("/api/table/"+i)
for q in s["steps"]: print(q["by"],q["kind"],q["source"],q.get("placement"),q["targets"],q["label"],q["beats"])
json.dump(s,open("/tmp/s127.json","w"))
print("----", list(r), len(r["steps"]))
for q in r["steps"]: print(q["n"] if "n" in q else "", q["by"],q["kind"],q["source"],q.get("placement"),q["targets"],q["label"],q["beats"])
u=req(f"/api/table/{i}?since=0"); print(len(u["steps"]), u["turn"], u["moving"])
json.dump(s["steps"][:1]+u["steps"],open("/tmp/s127.json","w"))
