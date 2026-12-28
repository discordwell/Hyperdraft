"""Ids of a megabyte in the path, by raw socket, to my own server; then what it holds a minute later. And a road's match over a restart."""
import json, socket, sys, time
import httpx

pid, what = sys.argv[1], sys.argv[2]
notes = "/tmp/look-road-tools/road.json"


def mem():
    lines = {l.split(":")[0]: l.split(":")[1].strip() for l in open(f"/proc/{pid}/status")}
    return lines["VmRSS"], lines["VmSwap"]


c = httpx.Client(base_url="http://127.0.0.1:8460/api", timeout=60)
if what == "before":
    r = c.post("/road", json={"game": "hearthstone", "deck": "Mage"}).json()
    p = c.post(f"/road/{r['id']}/play", json={"foe": 1, "level": "hard", "at": 1}).json()
    json.dump({"id": r["id"], "match": p["match"], "stops": p["stops"]}, open(notes, "w")); print("road", r["id"], p["phase"])
    for kind in ("road", "draft"):
        print("before", kind, mem())
        said = {}
        for n in range(300):
            with socket.create_connection(("127.0.0.1", 8460)) as s:
                try:
                    s.sendall(f"GET /api/{kind}/{n:06d}{'x' * 1_000_000} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n".encode())
                    first = s.recv(200).split(b"\r\n")[0].decode()
                except OSError as why:
                    first = type(why).__name__
            said[first] = said.get(first, 0) + 1
        print("after", kind, said, mem())
    time.sleep(20); print("20 s later", mem())
else:
    was = json.load(open(notes))
    p = c.get("/road/" + was["id"]).json()
    print("after the restart:", p["phase"], p["stops"] == was["stops"], "match", c.get("/table/" + was["match"]).status_code,
          "play gives the same:", c.post(f"/road/{was['id']}/play", json={"foe": 0, "at": 1}).json()["match"] == was["match"])
