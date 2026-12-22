"""Play matches over HTTP on port A at random; then ask server B (same folder, started apart: what a restart is) for each."""
import sys, json, random, time, urllib.request, urllib.error
A,B,game,deck,foe,level,N,moves=sys.argv[1:9]
def req(port,path,body=None):
    r=urllib.request.Request(f"http://127.0.0.1:{port}/api/table{path}",None if body is None else json.dumps(body).encode(),{"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(r,timeout=90) as a: return json.load(a)
    except urllib.error.HTTPError as e: return {"http":e.code,"body":e.read()[:200].decode()}
    except Exception as e: return {"http":type(e).__name__,"body":str(e)}
for k in range(int(N)):
    rng=random.Random(k); ask={"game":game,"level":level,"seed":k}
    if deck!="-": ask["deck"]=deck
    if foe!="-": ask["foe_deck"]=foe
    p=req(A,"",ask); 
    if "http" in p: print(k,"open",p); continue
    mid=p["id"]; n=0; stuck=0; last=p
    while n<int(moves) and not p.get("over"):
        if p["turn"]!="you":
            t=time.time(); q=req(A,f"/{mid}?since={p['last']}&wait=8")
            if "http" in q: print(f"seed {k}: GET after my {n} moves ->",q); break
            stuck = stuck+1 if q["last"]==p["last"] else 0; p={**q}
            if stuck>=4: print(f"seed {k}: FROZEN after my {n} moves: 32 s with nothing new, it is the opponent's move; undo {p['undo']}; last step {last['steps'][-1]['label'] if last['steps'] else '-'}"); break
            continue
        live=[m for m in p["moves"] if not m["why_not"]]
        if not live: print(f"seed {k}: my turn, no moves"); break
        m=rng.choice(live); q=req(A,f"/{mid}/move",{"move":m["id"],"at":p["last"]}); n+=1
        if "http" in q:
            print(f"seed {k}: move {n} '{m['label']}' ->",q); g=req(A,f"/{mid}?since=-1"); print("    then GET ->", {x:g.get(x) for x in ("http","body","turn","last")}); break
        f=[s["label"] for s in q["steps"] if s["kind"]=="fault"]
        if f: print(f"seed {k}: fault step after {n}:",f[:2])
        last=q if q["steps"] else last; p=q
    print(f"seed {k}: {mid} {n} moves, over: {p.get('over')}")
    if B!="-":
        b=req(B,f"/{mid}"); print("    after a restart ->", b if "http" in b else "loads")
