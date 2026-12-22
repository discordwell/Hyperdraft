"""api.py new DECK FOE [seed] | api.py ID [move-id-or-label-start | ?prefix]...   plays by the table's own API on 8211 and prints the position."""
import json, sys, time, urllib.request, os
sys.path.insert(0, os.getcwd())
from src.table.games.hearthstone import GAME
B = "http://127.0.0.1:8211/api/table"
def call(path, body=None):
    r = urllib.request.Request(B + path, None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r))
def wait(id):
    while True:
        p = call(f"/{id}?since=-1")
        if p["over"] or p["turn"] == "you": return p
        time.sleep(.3)
def show(id, since):
    p = wait(id)
    for s in p["steps"][since + 1:]:
        print(f"  [{s['by']}] {s['label']}" + "".join(f"\n      . {b['says']}" for b in s["beats"] if b.get("says")))
    b = p["steps"][-1]["board"]
    print(GAME.tell(b)); print("OVER", p["over"]) if p["over"] else None
    print("MOVES:", " | ".join(f"{m['label']}" for m in p["moves"] if not m["why_not"]))
    return p
a = sys.argv[1:]
if a[0] == "new":
    p = call("", {"game": "hearthstone", "deck": a[1], "foe_deck": a[2], "level": "hard", "seed": int(a[3]) if len(a) > 3 else 5}); print(p["id"]); show(p["id"], -1)
else:
    id, p = a[0], wait(a[0]); start = p["last"]
    for want in a[1:]:
        look = want.startswith("?"); want = want.lstrip("?")
        m = next((m for m in p["moves"] if not m["why_not"] and (m["id"] == want or m["label"].lower().startswith(want.lower()))), None)
        if not m: print("NO MOVE", want); break
        if look:
            v = call(f"/{id}/preview", {"move": m["id"], "at": p["last"]}); print("--- preview", m["label"], "sure", v.get("sure")); print(GAME.tell(v["board"]))
            continue
        call(f"/{id}/move", {"move": m["id"], "at": p["last"]}); p = wait(id)
    show(id, start)
