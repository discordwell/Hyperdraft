"""undo.py <port> <match>: plays The Burning Elevator on an unseen door through the API, and asks for Undo."""
import json, sys, urllib.request
port, i = sys.argv[1:3]; B = f"http://127.0.0.1:{port}/api/table/{i}"
def call(path, body=None):
    r = urllib.request.Request(B + path, None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=60))
p = call("?since=-1"); m = next(x for x in p["moves"] if x["label"].startswith("The Burning Elevator") and "door/" in str(x["targets"]) and not x["why_not"])
print(m["label"], m["targets"])
look = call("/preview", {"move": m["id"], "at": p["last"]}); print("preview sure:", look.get("sure"), "thrown away:", str(look["board"]["foe"]["graveyard"])[-80:])
q = call("/move", {"move": m["id"], "at": p["last"]}); s = q["steps"][-1]; b = s["board"]
print([b["cards"][c]["name"] for c in b["foe"]["graveyard"]]); print({k: v for k, v in q.items() if "undo" in k})
u = call("/undo", {"at": q["last"]}); print("undo refused:", u["refused"], "hand", u["steps"][-1]["board"]["you"]["hand_size"] if u["steps"] else None)
