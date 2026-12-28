"""``make``: drafts left at four points on build 106 (8461). ``open``: the same ones asked of today's build (8460)."""
import json, sys, time
import httpx

what, notes = sys.argv[1], "/tmp/look-road-tools/drafts.json"
c = httpx.Client(base_url=f"http://127.0.0.1:{8461 if what == 'make' else 8460}/api", timeout=120)


def picks(id, page, most=999):
    while page["phase"] == "pick" and page["picks"]["made"] < most:
        page = c.post(f"/draft/{id}/pick", json={"cards": page["pack"][:page["take"]], "made": page["picks"]["made"]}).json()
    return page


def settled(r):
    return {k: v for k, v in r.items() if k not in ("cards", "guest", "swap")}


if what == "make":
    out = {}
    for name, most in (("picking", 5), ("build", 999), ("play", 999), ("lost one", 999)):
        page = c.post("/draft", json={"seed": 7}).json()
        page = picks(page["id"], page, most)
        if name in ("play", "lost one"):
            page = c.post(f"/draft/{page['id']}/play").json()
            if name == "lost one":
                c.post(f"/table/{page['match']}/concede", json={"at": 0})
            page = c.get(f"/draft/{page['id']}").json()
        out[name] = page
        print(name, page["id"], page["phase"])
    guest = c.post("/draft", json={"guest": True}).json()
    out["guest"] = guest; print("guest", guest["id"], guest["guest"])
    json.dump(out, open(notes, "w"))
else:
    for name, was in json.load(open(notes)).items():
        r = c.get(f"/draft/{was['id']}"); now = r.json()
        differ = [k for k in settled(was) if settled(now).get(k) != was[k]]
        print(name, r.status_code, now.get("phase"), "differs in", differ)
        if name == "guest":
            continue
        page = picks(was["id"], now)
        if page["phase"] == "play":
            m = page["matches"][-1]["match"]
            print("  its match opens:", c.get(f"/table/{m}").status_code); continue
        d = page["deck"]
        r = c.post(f"/draft/{was['id']}/deck", json={"spells": d["spells"], "lands": d["lands"], "by_hand": True})
        p = c.post(f"/draft/{was['id']}/play")
        print("  goes on: deck", r.status_code, "play", p.status_code, p.json().get("phase"))
