import lite, sys, time, random
sys.path.insert(0,'~/wt/clankers')
from src.table.game import table_game, Setup
from src.table.match import Match
g=table_game('clankers'); print(g.decks())
st=Setup('clankers',('forge','bulwark'),0,'hard',int(sys.argv[1]) if len(sys.argv)>1 else 3)
m=Match('0'*16,st)
t=time.time(); n=0
bot=g.bot('p1','forge','hard',1)
while m.ended is None and n<400:
    while m.foe_step(): pass
    if m.ended is not None: break
    d=g.hand.decision(m.game); a=bot.decide(m.game,d,g.port); n+=1
    if n in (12,30): print(g.tell(m.board())); print([x.label+('*' if x.chance else '') for x in m.legal() if not x.disabled_reason])
    m.act(a.id)
print(m.ended, n, time.time()-t)
from src.ai.clankers.bot import play_on
from src.ai.core.fork import fork_for_seat
d=g.deal(st)
for k in range(5):
    t=time.time(); w=fork_for_seat(d.game,'p1',g.port,random.Random(k)); r=g.play_out(w,'p1',k); print(r, round(time.time()-t,3))
