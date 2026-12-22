import asyncio, httpx, sys, time
B="http://127.0.0.1:%s"%sys.argv[1]
async def main():
    async with httpx.AsyncClient(base_url=B,timeout=60) as c:
        for g in ["hearthstone","pokemon","yugioh","minecraft","finance","depths","scp","cats","clankers","mtg"]:
            r=await c.post("/api/match/create",json={"game_mode":g,"mode":"bot_vs_bot"})
            if r.status_code!=200: print(g,r.status_code,r.text[:200]); continue
            m=r.json()["match_id"]
            try: s=(await c.post(f"/api/match/{m}/start",timeout=25)).status_code
            except Exception as e: s=type(e).__name__
            r=await c.get(f"/api/match/{m}/state"); j=r.json() if r.status_code==200 else {}
            print(g,s,r.status_code,{k:j.get(k) for k in ("turn_number","is_game_over","winner")},flush=True)
asyncio.run(main())
