from api import *
import subprocess, random, signal, threading
from concurrent.futures import ThreadPoolExecutor
rng=random.Random(1); T=os.environ.get("T","/tmp/look-keep")
G=["cats","hearthstone","mtg","yugioh","depths","scp","clankers","pokemon","finance","minecraft","kindling"]
res={"rounds":0,"load200":0,"other":[],"steps_lost":0,"broke":0,"stuck":0}
def play(i,stop,seen):
    while not stop.is_set():
        try:
            s,p=call("GET",f"/api/table/{i}?since=-1&wait=1"); 
            if s!=200: return
            seen[i]=[(x["n"],x["kind"],x["label"],x["board"]) for x in p["steps"]]
            if p["over"]: return
            if p["turn"]=="you":
                m=random.choice([m for m in p["moves"] if not m["why_not"]]); s,p=call("POST",f"/api/table/{i}/move",{"move":m["id"],"at":p["last"]})
                seen[i]=seen[i]+[(x["n"],x["kind"],x["label"],x["board"]) for x in p["steps"]]
        except Exception: return
for rnd in range(int(sys.argv[1])):
    subprocess.run(["/tmp/look-keep-scratch/restart.sh",T,D])
    ids=[]
    for g in G:
        s,p=call("POST","/api/table",{"game":g,"level":"hard"}); ids.append((g,p["id"]))
    stop=threading.Event(); seen={}
    ts=[threading.Thread(target=play,args=(i,stop,seen)) for _,i in ids]; [t.start() for t in ts]
    time.sleep(rng.uniform(1,5)); sig=signal.SIGKILL if rnd%2 else signal.SIGTERM
    pid=int(subprocess.run("pgrep -f 'python -m uvicorn.*8178' | head -1",shell=True,capture_output=True,text=True).stdout)
    os.kill(pid,sig); stop.set(); [t.join() for t in ts]; 
    t0=time.time()
    while os.path.exists(f"/proc/{pid}") and open(f"/proc/{pid}/stat").read().split()[2]!="Z": time.sleep(.2)
    res.setdefault("stop_s",[]).append((sig.name,round(time.time()-t0,1)))
    force=rnd%4>=2
    for g,i in ids:
        f=f"{D}/{i}.json"; r=json.load(open(f)); res["broke"]+=r["broke"]
        if force: r["log"]=["zz"]+r["log"]; open(f,"w").write(json.dumps(r))
    subprocess.run(["/tmp/look-keep-scratch/restart.sh",T,D]); res["rounds"]+=1
    for g,i in ids:
        s,p=call("GET",f"/api/table/{i}")
        if s!=200: res["other"].append((g,i,s,sig.name,force,str(p)[:80])); continue
        res["load200"]+=1
        now=[(x["n"],x["kind"],x["label"],x["board"]) for x in p["steps"]]
        if now[:len(seen.get(i,[]))]!=seen.get(i,[]): res["steps_lost"]+=1; res["other"].append((g,i,"steps",sig.name,force,len(now),len(seen[i])))
        t=time.time()
        while p["turn"]=="foe" and not p["over"] and time.time()-t<40: s,p=call("GET",f"/api/table/{i}?since={p['last']}&wait=10")
        if p["turn"]=="foe" and not p["over"]: res["stuck"]+=1; res["other"].append((g,i,"stuck",sig.name,force))
    print(rnd,json.dumps(res),flush=True)
print(json.dumps(res,indent=0)[:3000])
