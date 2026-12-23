import json, sys, urllib.request as u
B = f"http://127.0.0.1:{sys.argv[1]}"
def post(p, b): return json.load(u.urlopen(u.Request(B+p, json.dumps(b).encode(), {"content-type": "application/json"})))
for seed in map(int, sys.argv[2:]):
    r = post("/api/table", dict(game="draft", deck="UB", foe_deck="BR", level="hard", seed=seed)); 
    import time; time.sleep(1.5)
    p = json.load(u.urlopen(B+f"/api/table/{r['id']}?since=-1")); print(seed, p["turn"], p["ask"], [(s["kind"], s["label"]) for s in p["steps"]], [m["label"] for m in p["moves"]][:5])
