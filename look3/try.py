import asyncio, httpx, sys, time, os, subprocess
B="http://127.0.0.1:%s"%sys.argv[1]
def rss():
    out=subprocess.run("ps -eo rss,args | grep 'port %s' | grep -v grep | sort -n | tail -1"%sys.argv[1],shell=True,capture_output=True,text=True).stdout.split()
    return int(out[0])//1024 if out else None
async def main():
    async with httpx.AsyncClient(base_url=B,timeout=120,limits=httpx.Limits(max_connections=60)) as c:
        async def lag(work):
            worst=0; t=asyncio.create_task(work)
            while not t.done():
                a=time.monotonic(); await c.get("/api/bot-game/list?status=none"); worst=max(worst,time.monotonic()-a); await asyncio.sleep(.02)
            return await t, round(worst,2)
        print("rss",rss())
        # 1 concurrent double start of one bot match
        m=(await c.post("/api/match/create",json={"game_mode":"mtg","mode":"bot_vs_bot"})).json()["match_id"]
        rs=await asyncio.gather(*[c.post(f"/api/match/{m}/start") for _ in range(8)],return_exceptions=True)
        print("double start",[getattr(r,'status_code',repr(r)) for r in rs])
        m=(await c.post("/api/match/create",json={"game_mode":"hearthstone","mode":"human_vs_bot"})).json()["match_id"]
        async def st(m):
            try: return (await c.post(f"/api/match/{m}/start",timeout=5)).status_code
            except Exception as e: return type(e).__name__
        print("double start human",await asyncio.gather(*[st(m) for _ in range(8)]))
        async def bot(i):
            try: return (await c.post("/api/bot-game/start",json={"mode":"mtg","delay_ms":500},timeout=8)).status_code
            except Exception as e: return type(e).__name__
        print("many bots",await asyncio.gather(*[bot(i) for i in range(20)]))
        l=(await c.get("/api/bot-game/list?status=running")).json(); print("running",l["total"])
        print("rss",rss())
        async def junk(n):
            sem=asyncio.Semaphore(20)
            async def one():
                async with sem:
                    return (await c.post("/api/match/create",json={"game_mode":"mtg","mode":"human_vs_bot"})).status_code
            r=await asyncio.gather(*[one() for _ in range(n)]); return {k:r.count(k) for k in set(r)}
        for _ in range(2):
            t=time.time(); print("300 matches made, never started",await lag(junk(300)),round(time.time()-t,1),"s rss",rss())
        async def big():
            r=await c.post("/api/match/create",json={"game_mode":"mtg","player_deck":["x"*199+str(i%10) for i in range(250)]}); return r.status_code
        print("250 unknown names",await lag(big()))
        for w in ["-1","99999999999999999999","1e3","nan"]:
            r=await c.get("/api/pic/card/x.png",params={"w":w}); print("w",w,r.status_code)
        for p in ["card/..%2f..%2fREADME.md","card/%2fetc%2fpasswd","card/%00","card/"+"a"*3000,"pokemon/..%2f..%2fx","mtg/art/%ed%a0%80","mtg/art/..%2f..%2fetc","cube/art/..","ygo/..%2f1.jpg","nope/x"]:
            r=await c.get("/api/pic/"+p); print("pic",p[:40],r.status_code,r.headers.get("content-type"))
asyncio.run(main())
