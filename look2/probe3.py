exec(open("/tmp/look2/probe.py").read().split("async def main")[0])
async def main():
    async with httpx.AsyncClient(base_url=B+"/api",timeout=400) as c:
        for n in (5000,250):
            r=await c.post("/match/create",json={"mode":"bot_vs_bot","game_mode":"mtg","player_deck":["Forest"]*n,"ai_deck":["Forest"]*n}); print(n,r.status_code,len(r.content))
        ids=[]
        for i in range(4):
            m=(await c.post("/match/create",json={"mode":"bot_vs_bot","game_mode":"mtg","player_deck":["Forest"]*250,"ai_deck":["Forest"]*250})).json()["match_id"]
            await c.post(f"/match/{m}/start"); ids.append(m)
        t=time.time()
        while time.time()-t<240:
            await asyncio.sleep(20)
            ss=[(await c.get(f"/match/{m}/state")).json() for m in ids]
            print(round(time.time()-t),"s",[(s["turn_number"],s["is_game_over"]) for s in ss],rss()[1],flush=True)
            if all(s["is_game_over"] for s in ss): break
        for i in range(16):
            while (r:=await c.post("/bot-game/start",json={"mode":"cats","delay_ms":0})).status_code==429: await asyncio.sleep(.5)
        await asyncio.sleep(5)
        print("list",(await c.get("/bot-game/list")).json()["total"],"old match",(await c.get(f"/match/{ids[0]}/state")).status_code,"its replay",(await c.get(f"/match/{ids[0]}/replay",params={"limit":1})).status_code,rss()[1])
asyncio.run(main())
