"""Plays jeskai v mono red over the wire until a question with several answers is up, then picks one and shows what changes."""
import json, sys, time, urllib.request as U
B = "http://127.0.0.1:%s/api/table" % sys.argv[1]
def call(p, body=None):
    r = U.Request(B + p, data=None if body is None else json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    try: return json.load(U.urlopen(r, timeout=60))
    except U.HTTPError as e: return {"error": e.code, "text": e.read().decode()[:300]}
import urllib.error; U.HTTPError = urllib.error.HTTPError
m = call("", dict(game="mtg", level="regular", seed=12, deck="jeskai_control_netdeck", foe_deck="mono_red_netdeck"))
i = m["id"]; print(i, list(m))
last = m["last"]
for n in range(400):
    s = call(f"/{i}?since=999999")
    if s["over"]: print("over"); break
    if s["turn"] != "you": time.sleep(.3); continue
    ms = [x for x in s["moves"] if not x.get("why_not")]
    if any(x["kind"] == "pick" for x in ms):
        print("PICK", s["last"], s["ask"], json.dumps(ms)[:1500]); break
    def rank(x):
        k, l = x["kind"], x["label"]
        return (0 if "Stock Up" in l else 1 if k in ("land", "play") and "land" in (k + l).lower() else 2 if k == "land" else 8 if k in ("pass", "end", "done", "keep") else 5 if k == "cast" and not x["targets"] else 9)
    x = min(ms, key=rank); r = call(f"/{i}/move", dict(move=x["id"], at=s["last"]))
    if "error" in r: print("refused", x["kind"], x["label"], r)
