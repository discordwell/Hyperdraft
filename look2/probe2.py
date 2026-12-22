import asyncio, httpx, time, subprocess
exec(open("/tmp/look2/probe.py").read().split("async def main")[0])
async def main():
    async with httpx.AsyncClient(base_url=B+"/api",timeout=400,limits=httpx.Limits(max_connections=200)) as c:
        async def ping():
            await asyncio.sleep(0.2); t=time.time(); await c.get("/health"); return round(time.time()-t,2)
        print("rss",rss())
        for i in range(6):
            r=await c.post("/bot-game/start",json={"delay_ms":0,"mode":"mtg"}); g=r.json()["game_id"]
            while (s:=(await c.get(f"/bot-game/{g}/status")).json())["status"]=="running": await asyncio.sleep(1)
            t=time.time(); x=await c.get(f"/bot-game/{g}/replay"); print("mtg game",i,"turns",s["turn"],"replay MB",round(len(x.content)/1e6,1),"in",round(time.time()-t,2),rss()[1],flush=True)
        for n in (5000,100000):
            t0=time.time(); p=asyncio.create_task(ping())
            r=await c.post("/match/create",json={"mode":"bot_vs_bot","game_mode":"mtg","player_deck":["Forest"]*n,"ai_deck":["Forest"]*n})
            print("match deck",n,r.status_code,"took",round(time.time()-t0,1),"health waited",await p,rss()[1],flush=True)
            if n==5000: m=r.json()["match_id"]
        rs=[]
        for i in range(4):
            m=(await c.post("/match/create",json={"mode":"bot_vs_bot","game_mode":"mtg","player_deck":["Forest"]*5000,"ai_deck":["Forest"]*5000})).json()["match_id"]
            rs.append((await c.post(f"/match/{m}/start")).status_code)
        print("four starts",rs)
        for i in range(6):
            await asyncio.sleep(20); s=(await c.get(f"/match/{m}/state")).json()
            print("after",(i+1)*20,"s: turn",s["turn_number"],"over",s["is_game_over"],"others:",(await c.post("/bot-game/start",json={"mode":"cats"})).status_code,rss()[1],flush=True)
asyncio.run(main())
