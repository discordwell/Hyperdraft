import sys,random,time,cProfile,pstats
sys.path.insert(0,'.')
from src.table.game import table_game
import src.ai.draft.registry as R
from src.ai.draft import quick
from src.engine import draft_core as D
decks=[d.id for d in table_game("draft").decks()] if hasattr(table_game("draft"),'decks') else []
rng=random.Random(5); games=[]
for s in range(12):
    a,b=rng.sample(decks,2); games.append(D.new_game((R.deck_list(a),R.deck_list(b)),s))
def run():
    n=0
    for i,g in enumerate(games):
        h=D.clone(g); h.log=None; quick.play_out(h,0,random.Random(i)); n+=h.turn
    return n
t=time.process_time(); n=run(); dt=time.process_time()-t; print('a match',dt/12*1000,'ms;',n/12,'turns')
if len(sys.argv)>1:
    p=cProfile.Profile(); p.runcall(run); pstats.Stats(p).sort_stats('tottime').print_stats(28)
