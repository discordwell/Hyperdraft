"""drive.py <port> <deck> <foe> <level> <seed> <want: python expression over b (board), m (moves)> [play first: card names, comma separated]
Plays the person's side through the API until ``want`` holds on their own turn; prints the match's id and the board's stakes."""
import json, sys, time, urllib.request
port, deck, foe, level, seed, want = sys.argv[1:7]
first = [x.strip() for x in sys.argv[7].split(",")] if len(sys.argv) > 7 else []
B = f"http://127.0.0.1:{port}/api/table"
def call(path, body=None):
    r = urllib.request.Request(B + path, None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=60))
page = call("", {"game": "scp", "level": level, "seed": int(seed), "deck": deck, "foe_deck": foe})
i = page["id"]
def mine():
    since = 0
    for _ in range(400):
        p = call(f"/{i}?since=-1")
        if p.get("over"): return p
        if p["turn"] == "you" and p["moves"]: return p
        time.sleep(.3)
    raise SystemExit("no turn")
for _ in range(300):
    p = mine(); b = p["steps"][-1]["board"]; m = [x for x in p["moves"] if not x["why_not"]]
    if p.get("over"): print("over", p["over"]); break
    main = any(x["kind"] == "end_turn" for x in m)
    if "run" in want and b["run"] and eval(want): print("FOUND"); break
    if main and eval(want, {"b": b, "m": m, "any": any, "all": all, "len": len, "name": lambda c: b["cards"][c].get("name")}):
        print("FOUND"); break
    pick = next((x for f in first for x in m if x["kind"] == "play" and x["label"].startswith(f)), None) if main else None
    pick = pick or next((x for x in m if x["kind"] in ("draw",)), None) or next((x for x in m if x["kind"] in ("end_turn", "drop", "back", "close", "leave")), m[0])
    if main and pick["kind"] == "draw" and b["you"]["hand_size"] >= b["you"]["hand_limit"]:
        pick = next((x for x in m if x["kind"] == "gain"), pick)
    if deck in ("blackfiles", "nightshift", "corridor", "secondchance"):
        pick = next((x for k in ("door", "lay", "heat") for x in m if x["kind"] == k and (k != "door" or b["turn"] < 3 and x["placement"] == "door/1")), pick)
    elif "run" in want:
        kinds = ("break", "take", "back", "open") if b["run"] else ("run",) if main else ()
        go = [x for k in kinds for x in m if x["kind"] == k and (k != "run" or x["placement"] != "cell/0" and b["cells"][int(x["placement"][5:]) - 1]["doors"])]
        crew = next((x for f in first for x in m if x["kind"] == "play" and x["label"].startswith(f)), None) if main else None
        pick = crew or (go[0] if go else pick)
    if b["run"]: print("run", b["run"]["door"], [x["kind"] for x in m], pick["kind"])
    print(b["turn"], pick["kind"], pick["label"], [x["label"] for x in m if x["kind"]=="run"], [len(c["doors"]) for c in b["cells"]])
    call(f"/{i}/move", {"move": pick["id"], "at": p["last"]})
print("ID", i, "round", b["turn"], "hand", b["you"]["hand_size"], "money", b["you"]["money"])
for c in b["cells"]: print(c["place"], c["heat"], c["card"], c["doors"], c.get("lie_burns"), c.get("lies"))
print(b["unseen"]); print([b["cards"][c]["name"] for c in b["you"]["table"]], [b["cards"][c]["name"] for c in b["you"]["hand"]])
