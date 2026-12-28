"""Probe my own server on 127.0.0.1:8460 for the road's faults."""
import asyncio, json, sys, time
import httpx

BASE = "http://127.0.0.1:8460/api"


async def main():
    async with httpx.AsyncClient(base_url=BASE, timeout=120) as c:
        async def post(path, body, show=300):
            r = await c.post(path, content=body if isinstance(body, (bytes, str)) else json.dumps(body), headers={"content-type": "application/json"})
            return r.status_code, r.text[:show], r
        games = (await c.get("/table/games")).json()["games"]
        print("roads:", [(g["id"], g["road"]) for g in games])
        game = next(g["id"] for g in games if g["road"])
        decks = [d["id"] for d in next(g for g in games if g["id"] == game)["decks"]]
        print("-- begin, bad input")
        for body in [{"game": "../../etc", "deck": "x"}, {"game": "mtg", "deck": "x"}, {"game": game, "deck": "../x"}, {"game": game, "deck": "\ud800"},
                     {"game": "\ud800", "deck": "x"}, {"game": game, "deck": ["x"]}, {"game": game}, {"game": game, "deck": decks[0], "seed": 1.5},
                     {"game": game, "deck": "A" * 3_000_000}]:
            s, t, _ = await post("/road", body, 160)
            print(s, t)
        for seed in ("9" * 4000, "-" + "9" * 4299, "9" * 5000, "1e400", "NaN"):
            s, t, _ = await post("/road", '{"game":"%s","deck":"%s","seed":%s}' % (game, decks[0], seed), 120)
            print("seed", seed[:4], len(seed), s, t)
        r = (await c.post("/road", json={"game": game, "deck": decks[0]})).json()
        id = r["id"]
        print("road", id, r["phase"], "page bytes", len(json.dumps(r)), "keys", list(r))
        print("-- ids")
        for bad in ("../roads/" + id, "..%2Froads%2F" + id, "%2e%2e%2froads%2f" + id, id + ".json", id.upper(), id + "%0a", id + "%00", "x" * 5000, "%F0%9F%98%80"):
            g = await c.get("/road/" + bad); d = await c.get("/draft/" + bad)
            print(bad[:40], g.status_code, g.text[:90], "| draft", d.status_code, d.text[:60])
        print("road id at the draft:", (await c.get("/draft/" + id)).status_code, "at the table:", (await c.get("/table/" + id)).status_code)
        print("-- play, bad input")
        for body in [{"foe": 0, "at": 1}, {"foe": 7, "level": "hard", "at": 1}, {"foe": -1, "level": "hard", "at": 1}, {"foe": 10 ** 30, "level": "hard", "at": 1},
                     {"foe": 0, "level": "nightmare", "at": 1}, {"foe": 0, "level": "hard", "at": 9}, {"foe": 0, "level": "hard", "at": -1}]:
            s, t, _ = await post(f"/road/{id}/play", body); print(body, s, t[:130])
        s, t, _ = await post(f"/road/{id}/take", {"swaps": [], "at": 1}); print("take before a match", s, t[:120])
        print("-- twelve presses at once")
        many = await asyncio.gather(*[c.post(f"/road/{id}/play", json={"foe": n % 2, "level": "regular", "at": 1}) for n in range(12)])
        print([m.status_code for m in many], "matches dealt:", {m.json().get("match") for m in many})
        m = many[0].json()["match"]
        page = (await c.get("/road/" + id)).json()
        t = (await c.get("/table/" + m)).json()
        print("phase", page["phase"], "stops matches", page["stops"][-1]["matches"], "table run", t["run"], "decks", t["decks"]["foe"]["id"])
        s, x, _ = await post(f"/road/{id}/take", {"swaps": [], "at": 1}); print("take while a match is on", s, x[:120])
        s, x, _ = await post(f"/table/{m}/again", {}); print("again", s, x[:120])
        print("-- lose twice, asked by many at once")
        for _ in range(2):
            p = (await c.post(f"/road/{id}/play", json={"foe": 0, "level": "regular", "at": 1})).json()
            print("concede", (await c.post(f"/table/{p['match']}/concede", json={"at": 0})).status_code)
            looks = await asyncio.gather(*[c.get("/road/" + id) for _ in range(12)])
            print([l.status_code for l in looks], {str(l.json()["record"]) for l in looks}, looks[0].json()["phase"])
        s, x, _ = await post(f"/road/{id}/play", {"foe": 0, "at": 1}); print("play after the end", s, x[:120])
        print("-- how long a look takes")
        r = (await c.post("/road", json={"game": game, "deck": decks[1]})).json()
        t0 = time.perf_counter()
        for _ in range(100):
            await c.get("/road/" + r["id"])
        print("look, one after another: %.1f ms" % ((time.perf_counter() - t0) * 10))
        g = await c.get("/table/games"); t0 = time.perf_counter()
        for _ in range(100):
            await c.get("/table/games")
        print("games, one after another: %.1f ms" % ((time.perf_counter() - t0) * 10))

asyncio.run(main())
