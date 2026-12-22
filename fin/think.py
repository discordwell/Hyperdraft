import sys; sys.path.insert(0,'~/wt/finance')
from src.table import thinking, guest
from src.table.match import Match
from src.table.game import Setup, table_game
import inspect, time
G=table_game('finance'); m=Match('1'*16,Setup('finance',('Bull Run','Bear Raid'),0,'regular',5,{},0)); bot=G.bot('p0','Bull Run','regular',5); n=0
while m.mover is not None and n<45:
    n+=1
    if m.bot_to_move: m.foe_step()
    else: m.act(bot.decide(m.game,G.port.decision(m.game),G.port).id)
while m.bot_to_move: m.foe_step()
c=guest.Seat(m,'p0') 
print(inspect.signature(guest.Seat))
if c:
    t=time.time(); print(thinking.think(c,8)[:2600]); print(round(time.time()-t,1))
