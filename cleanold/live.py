"""Which functions of src run when the twelve tables are played (random moves, regular bots off)."""
import sys, json, random, time
sys.path.insert(0,'~/wt/clean-old')
R='~/wt/clean-old/src/'
seen=set()
M=sys.monitoring
M.use_tool_id(3,'cov')
def start(code, off):
    if code.co_filename.startswith(R): seen.add(code.co_filename[len(R):]+'::'+code.co_qualname)
    return M.DISABLE
M.register_callback(3,M.events.PY_START,start)
M.set_events(3,M.events.PY_START)
from tests.table.test_match import *
from tests.table.test_match import _Random
import itertools
out={}
game=sys.argv[1]; budget=float(sys.argv[2])
rules=table_game(game)
import inspect
t0=time.time(); n=0; errs=0
decks=[d.id for d in rules.decks()] if hasattr(rules,'decks') and callable(rules.decks) else None
seed=0
imp=set(seen)
while time.time()-t0<budget:
    seed+=1
    s=setup(game,seed)
    if decks:
        a=decks[seed%len(decks)]; b=decks[(seed*3+1)%len(decks)]
        try:
            m=Match('0'*16,Setup(game,(a,b),s.you,'regular',seed)); 
        except Exception as e:
            m=Match('0'*16,s)
    else: m=Match('0'*16,s)
    m.bots={pid:_Random(seed) for pid in m.bots}
    try: walk(m,random.Random(seed),400)
    except Exception as e: errs+=1; last=repr(e)
    n+=1
json.dump(sorted(seen),open(f'/tmp/cleanold/live-{game}.json','w'))
print(game,n,'matches',errs,'errors',len(seen),'functions', len(seen-imp), locals().get('last'))
