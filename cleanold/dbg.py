import sys,asyncio,time,os; sys.path.insert(0,'~/wt/clean-old'); os.environ['HYPERDRAFT_STRICT']='1'
from httpx import ASGITransport, AsyncClient
from fastapi import FastAPI
from src.server.routes import match
from src.server.session import session_manager
app=FastAPI(); app.include_router(match.router,prefix="/api")
async def main():
  async with AsyncClient(transport=ASGITransport(app=app), base_url="http://site/api/match") as b:
    for mode in sys.argv[1:]:
        t=time.time()
        r=await b.post("/create",json={"game_mode":mode,"ai_difficulty":"easy","player_name":"A"}); made=r.json()
        s=session_manager.sessions[made['match_id']]
        going=asyncio.create_task(b.post(f"/{made['match_id']}/start"))
        for i in range(100):
            await asyncio.sleep(0.02)
            if s.is_started: break
        await asyncio.sleep(0.3)
        st=(await b.get(f"/{made['match_id']}/state",params={"player_id":made['player_id']})).json()
        print(mode,i,going.done(),{k:(v if not isinstance(v,(list,dict)) else type(v).__name__) for k,v in st.items() if k in('game_mode','active_player','priority_player','phase','is_game_over','turn_number','waiting_for_choice','mulligan','pending_choice')},len(st),made['player_id'],round(time.time()-t,2),flush=True)
        r=await asyncio.wait_for(b.post(f"/{made['match_id']}/concede",params={"player_id":made['player_id']}),10); print(r.status_code,r.text[:100])
        print((await asyncio.wait_for(going,10)).status_code)
asyncio.run(main())
