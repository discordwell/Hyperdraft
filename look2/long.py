"""How long does each game live, and how much does it hold: count the pauses between actions with no delay."""
import asyncio, sys, time, os, pickle, random
sys.path.insert(0, os.path.expanduser("~/wt/server-look-2")); os.chdir(os.path.expanduser("~/wt/server-look-2"))
from src.server import session as S
from src.server.routes import bot_game as B
from src.server.models import StartBotGameRequest
from fastapi import BackgroundTasks
mode=sys.argv[1]
real=asyncio.sleep
async def main():
    for i in range(int(sys.argv[2])):
        n=0
        async def sleep(d,*a):
            nonlocal n
            if d==5.0: n+=1; return await real(0)
            return await real(d,*a)
        asyncio.sleep=sleep
        r=await B.start_bot_game(StartBotGameRequest(mode=mode,delay_ms=5000),BackgroundTasks())
        s=B.active_bot_games[r.game_id]; t=time.time()
        await B.run_bot_game(s)
        size=sum(len(f.model_dump_json()) for f in s.replay_frames)
        print(mode,"pauses",n,"=> minutes at 5s",round(n*5/60,1),"at 1s",round(n/60,1),"compute s",round(time.time()-t,1),"frames",len(s.replay_frames),"json MB",round(size/1e6,1),flush=True)
asyncio.run(main())
