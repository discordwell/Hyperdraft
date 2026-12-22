"""Two pages on one match over HTTP: page A plays (preview, move, sometimes undo) as the client does; page B reloads (GET since=-1) all the while.
After every step A's list of moves is compared with that of the same match replayed from its file."""
import sys, json, threading, random, time, urllib.request, urllib.error, os, collections, logging
sys.path.insert(0, os.getcwd()); logging.disable(50)
port, matches, moves, readers, folder = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
from pathlib import Path
from src.table import store
def req(path, body=None):
    r = urllib.request.Request(f"http://127.0.0.1:{port}/api/table{path}", None if body is None else json.dumps(body).encode(), {"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(r, timeout=60) as a: return json.load(a)
    except urllib.error.HTTPError as e: return {"http": e.code, "body": e.read()[:300].decode()}
DECKS=[('golgari_midrange_netdeck','simic_ouroboroid_netdeck'),('simic_ouroboroid_netdeck','mono_red_netdeck'),('sc32_2026_02_03_1st_mono_green_landfall_netdeck','jeskai_control_netdeck'),('azorius_simulacrum_netdeck','golgari_midrange_netdeck')]
seen=collections.Counter()
def ids(p): return sorted((m["id"], m["why_not"]) for m in p["moves"])
def play(k):
    rng=random.Random(k); d=DECKS[k%4]
    p=req("",{"game":"mtg","deck":d[0],"foe_deck":d[1],"level":"regular","seed":k}); mid=p["id"]; stop=threading.Event()
    def tab():
        while not stop.is_set():
            q=req(f"/{mid}?since=-1")
            if "http" in q: seen[f"reload {q['http']}"]+=1; print("reload", q, flush=True)
    ts=[threading.Thread(target=tab,daemon=True) for _ in range(readers)]; [t.start() for t in ts]
    n=0; bad=0
    try:
        while n<moves and not p.get("over"):
            if p["turn"]!="you": p=req(f"/{mid}?since={p['last']}&wait=20"); continue
            live=[m for m in p["moves"] if not m["why_not"] and m["kind"] not in ("stop","hold")]
            live=[m for m in live if m["kind"]!="end"] or live if rng.random()<.8 else live
            m=rng.choice(live)
            pv=req(f"/{mid}/preview",{"move":m["id"],"at":p["last"]})
            if not pv.get("ok") and pv.get("reason")!="late": seen["preview refused"]+=1; print(k,n,"preview",m["label"],pv.get("reason"),flush=True)
            q=req(f"/{mid}/move",{"move":m["id"],"at":p["last"]})
            if "http" in q: seen["move http"]+=1; print(k,n,"MOVE",m["label"],q,flush=True); break
            if q["refused"]: seen["refused"]+=1; print(k,n,"refused",m["label"],q["refused"],flush=True)
            if q["late"]: seen["late"]+=1; print(k,n,"late",m["label"],flush=True)
            if any(s["kind"]=="fault" for s in q["steps"]): seen["fault step"]+=1; print(k,n,"fault",[s["label"] for s in q["steps"] if s["kind"]=="fault"],flush=True)
            p=q; n+=1; seen["moves"]+=1
            if p["undo"]["can"] and rng.random()<.6:
                p=req(f"/{mid}/undo",{"at":p["last"]}); seen["undone"]+=1
            if p["turn"]=="you" and not p["over"]:
                try: truth=store.load(mid, Path(folder))[0]
                except Exception as e:
                    seen["match can no longer be loaded from its file"]+=1; j=json.loads((Path(folder)/f"{mid}.json").read_text())
                    print(k,n,"LOST:",type(e).__name__,e,"| last moves",[s["label"] for s in req(f"/{mid}?since=-1")["steps"] if s["by"]=="you"][-4:],"| log tail",j["log"][-4:],flush=True); break
                t=sorted((a.id,a.disabled_reason) for a in truth.legal()); have=ids(req(f"/{mid}?since={p['last']}"))
                have=[tuple(x) for x in have]
                if t!=have:
                    bad+=1
                    extra=[x for x in have if x not in t]; miss=[x for x in t if x not in have]
                    if bad<4: print(k,n,"MOVES DIFFER from the same match replayed: offered but wrong",extra[:4],"| missing",miss[:4],"| sees",p["moves"][0]["id"],flush=True)
                    seen["positions with a wrong move list"]+=1
    finally: stop.set(); [t.join() for t in ts]
    f=req(f"/{mid}?since=-1")
    try:
        truth=store.load(mid,Path(folder))[0]
        a=json.loads(json.dumps(truth.board())); b=f["steps"][-1]["board"]
        if a!=b: seen["board differs at the end"]+=1; print(k,"END board differs in",[x for x in a if a[x]!=b.get(x)],flush=True)
    except Exception as e: seen["match will not load after a restart"]+=1; print(k,"END reload from disk:",type(e).__name__,e,flush=True)
for k in range(matches): play(k)
print(readers,"other pages:",dict(seen))
