import asyncio, httpx, time, sys, subprocess, re
B="http://127.0.0.1:8207"
def rss():
    pid=subprocess.run("pgrep -f 'look2.short.py' | head -1",shell=True,capture_output=True,text=True).stdout.strip()
    return pid, subprocess.run(f"grep VmRSS /proc/{pid}/status",shell=True,capture_output=True,text=True).stdout.strip()
async def main():
    async with httpx.AsyncClient(base_url=B+"/api",timeout=300,limits=httpx.Limits(max_connections=200)) as c:
        print("rss",rss())
        t=time.time(); r=await c.get("/health"); print("health",r.status_code,time.time()-t)
        # double start
        for mode in ("bot_vs_bot","human_vs_bot"):
            m=(await c.post("/match/create",json={"mode":mode,"game_mode":"mtg"})).json()["match_id"]
            rs=await asyncio.gather(*[c.post(f"/match/{m}/start") for _ in range(6)],return_exceptions=True)
            print("double start",mode,[getattr(r,"status_code",r) for r in rs])
            await asyncio.sleep(1)
            r=await c.post(f"/match/{m}/concede",params={"player_id":"x"}); print("concede",r.status_code)
        await asyncio.sleep(3)
        # burst
        rs=await asyncio.gather(*[c.post("/bot-game/start",json={"mode":"cats","delay_ms":5000}) for _ in range(24)])
        print("burst",sorted(r.status_code for r in rs))
        ids=[r.json()["game_id"] for r in rs if r.status_code==200]
        l=(await c.get("/bot-game/list",params={"status":"running"})).json(); print("running",l["total"])
        for i in ids: await c.delete(f"/bot-game/{i}")
        await asyncio.sleep(8)
        # big deck
        for n in (2000,20000):
            t0=time.time()
            async def ping():
                await asyncio.sleep(0.3); t=time.time(); await c.get("/health"); return time.time()-t
            p=asyncio.create_task(ping())
            r=await c.post("/bot-game/start",json={"delay_ms":0,"bot1_deck":["Lightning Bolt"]*n,"bot2_deck":["Lightning Bolt"]*n})
            print("deck",n,r.status_code,"took",round(time.time()-t0,1),"health waited",round(await p,2),rss())
            if r.status_code==200: await c.delete("/bot-game/"+r.json()["game_id"])
        r=await c.post("/bot-game/start",json={"mode":"cats","delay_ms":5000,"bot1_name":"x"*3_000_000}); print("name",r.status_code)
        r2=await c.get("/bot-game/"+r.json().get("game_id","")+"/state"); print("state size",len(r2.content))
        r=await c.post("/bot-game/start",json={"mode":"nonsense","delay_ms":0}); print("mode",r.status_code,r.text[:200])
asyncio.run(main())
