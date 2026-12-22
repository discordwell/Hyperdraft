import time, random, json
from src.table.games.cats import GAME
from src.table.match import Match
from src.table.game import Setup
from src.engine import cat_house as E
from src.ai.cat_house.port import PORT
m=Match("x",Setup("cats",("Couch Empire","Shadow Cats"),0,"regular",3))
import statistics
tb=[];tp=[]
rng=random.Random(1)
while not m.ended:
    if m.bot_to_move: m.foe_step(); continue
    mv=[a for a in m.legal() if not a.disabled_reason]
    t=time.perf_counter(); GAME.board(m.game,m.you); tb.append(time.perf_counter()-t)
    for a in mv[:4]:
        t=time.perf_counter(); r=m.preview(a.id); tp.append((time.perf_counter()-t,a.chance,m.game.phase))
    m.act(rng.choice(mv).id)
print('board',statistics.mean(tb)*1e3,max(tb)*1e3); 
for c in (False,True):
    x=[t for t,k,_ in tp if k==c]; print(c,len(x),statistics.mean(x)*1e3,max(x)*1e3)
