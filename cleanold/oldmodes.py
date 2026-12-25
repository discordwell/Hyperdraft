import sys, asyncio, time, random, os
sys.path.insert(0,'~/wt/clean-old'); os.chdir('~/wt/clean-old')
os.environ['HYPERDRAFT_STRICT']='1'
from fastapi import BackgroundTasks
from src.server.routes.bot_game import start_bot_game, run_bot_game, active_bot_games
from src.server.models import StartBotGameRequest, AIDifficulty
async def one(mode,d1,d2,diff):
    r=await start_bot_game(StartBotGameRequest(mode=mode,bot1_deck_id=d1,bot2_deck_id=d2,bot1_difficulty=diff,bot2_difficulty=diff,delay_ms=0),BackgroundTasks())
    s=active_bot_games[r.game_id]
    await run_bot_game(s)
    return s
for mode in sys.argv[1:] or ['mtg','hearthstone','pokemon','yugioh','cats','clankers','depths','finance','minecraft','scp']:
    for diff in (AIDifficulty.EASY,AIDifficulty.MEDIUM):
        random.seed(3)
        t=time.process_time()
        try:
            s=asyncio.run(one(mode,None,None,diff))
            print(mode,diff.value,round(time.process_time()-t,2),'turns',getattr(s.game.turn_manager,'turn_number',None),'winner',s.winner_id is not None,s.is_finished,'log',len(s.game.state.event_log), s.deck_id_by_player)
        except Exception as e:
            print(mode,diff.value,'ERR',type(e).__name__,str(e)[:200])
