import json,urllib.request
def post(u,b): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8967"+u,json.dumps(b).encode(),{"Content-Type":"application/json"})))
for seed in (60,110,112,101,131):
    i=post("/api/table",dict(game="finance",level="regular",seed=seed,deck="The Deep End",foe_deck="Vulture Fund"))["id"]
    p=json.load(urllib.request.urlopen(f"http://127.0.0.1:8967/api/table/{i}?since=-1"))
    b=p["steps"][-1]["board"]; print(seed,b["phase"],b["active"],b["you"]["floor"],b["foe"]["floor"], p["steps"][0]["board"]["phase"])
