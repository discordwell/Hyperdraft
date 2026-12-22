from api import *
game=sys.argv[1]; n=int(sys.argv[2])
def settle(p):
    while p["turn"]!="you" and not p["over"]:
        s,p=call("GET",f"/api/table/{p['id']}?since=-1&wait=20")
    return p
for seed in range(20):
    s,p=call("POST","/api/table",{"game":game,"seed":seed}); p=settle(p); i=p["id"]; last=p["last"]
    # find a move that can be undone
    found=None
    for m in [m for m in p["moves"] if not m["why_not"]][:8]:
        s,q=call("POST",f"/api/table/{i}/move",{"move":m["id"],"at":last}); q=settle(q); last=q["last"]
        if q["undo"]["can"]:
            s,q=call("POST",f"/api/table/{i}/undo",{"at":last}); last=q["last"]; found=m["id"]; break
        if q["over"]: break
        p=q
    if found: break
a=sizes(i); t=time.time()
for k in range(n):
    s,q=call("POST",f"/api/table/{i}/move",{"move":found,"at":last}); 
    if "last" not in q: print("stopped",k,s,q); break
    if q.get("refused") or q.get("late"): print("stopped",k,q.get("refused"),q.get("late")); break
    if "last" not in q: print("stopped",k,s,str(q)[:300]); break
    last=q["last"]
    s,q=call("POST",f"/api/table/{i}/undo",{"at":last}); last=q["last"]
    if "last" not in q: print("stopped",k,s,q); break
    if q.get("refused") or q.get("late"): print("stopped",k,q.get("refused"),q.get("late")); break
dt=time.time()-t; b=sizes(i)
print(game,found,"cycles",k+1,"%.1fs"%dt,a,"->",b,"per request %.0f B"%((sum(b.values())-sum(a.values()))/(2*(k+1))), "last req ms")
