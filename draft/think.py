import sys,time,random
sys.path.insert(0,'~/wt/draft')
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table.guest import Guest, Seat, new_code
from src.table import thinking
rules=table_game('draft')
m=Match('t',Setup('draft',('UB','WR'),you=1,level='hard',seed=int(sys.argv[1]),guest=0))
c=Seat(m,Guest(new_code()))
stop=int(sys.argv[2])
while m.ended is None:
    s=m.mover
    if s==c.seat and m.game.g.turn>=stop and m.game.g.ask.kind=='main': break
    for a in rules.lines(m.game,s,'UB' if s==c.seat else 'WR',.5,1)[0]:
        if m.ended is None and m.mover==s and any(x.id==a.id for x in m.legal(s)): m.act(a.id,s)
        else: break
print(rules.tell(m.board(seat=c.seat)))
t=time.time(); print(thinking.think(c,12.0)); print(round(time.time()-t,1),'s')
