import sys, asyncio, time, random, os, io, contextlib
sys.path.insert(0,'~/wt/clean-old'); os.chdir('~/wt/clean-old')
os.environ['HYPERDRAFT_STRICT']='1'
from fastapi import BackgroundTasks
from src.server.routes.bot_game import start_bot_game, run_bot_game, active_bot_games
from src.server.models import StartBotGameRequest, AIDifficulty
from src.engine.types import ZoneType
async def one(mode,diff):
    r=await start_bot_game(StartBotGameRequest(mode=mode,bot1_difficulty=diff,bot2_difficulty=diff,delay_ms=0),BackgroundTasks())
    s=active_bot_games.pop(r.game_id)
    await run_bot_game(s)
    return s
for mode in sys.argv[2:] or ['mtg','hearthstone','pokemon','yugioh','cats','clankers','depths','finance','minecraft','scp']:
    held=set(); played=set(); errs=[]; noend=0
    t=time.process_time(); n=0
    N=int(sys.argv[1]); 
    for seed in range(N):
        random.seed(seed)
        buf=io.StringIO()
        with contextlib.redirect_stdout(buf):
            s=asyncio.run(one(mode,[AIDifficulty.EASY,AIDifficulty.MEDIUM,AIDifficulty.HARD][seed%3]))
        if 'Bot game error' in buf.getvalue(): errs.append((seed,buf.getvalue().strip().splitlines()[-1][:200]))
        if s.winner_id is None: noend+=1
        st=s.game.state
        if mode=='cats':
            continue
        for o in st.objects.values():
            if o.card_def is None: continue
            held.add(o.name)
            if o.zone not in (ZoneType.LIBRARY,ZoneType.HAND): played.add(o.name)
    print(mode,N,'games',round(time.process_time()-t,1),'s','cards',len(held),'never left hand/library',len(held-played),sorted(held-played)[:12],'no winner',noend,'errors',errs[:4],flush=True)
