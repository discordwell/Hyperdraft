import sys,time,os; sys.path.insert(0,os.getcwd())
from src.table.game import Setup
from src.table.match import Match
from src.table.guest import Seat, Guest, new_code
from src.table import thinking
import inspect
def match(a,b,seed,guest=0): return Match("0"*16, Setup("depths",(a,b),None,"hard",seed,guest=guest))
if __name__=='__main__':
    m=match(*sys.argv[1:3],int(sys.argv[3])); seat=Seat(m,Guest(new_code())); n=int(sys.argv[4])
    from src.table.thinking import best
    while m.ended is None and m.game.sea.turn<n:
        if m.mover==seat.seat:
            f=best(m.rules,m.game,seat.seat,seat.deck,1.0,1); print('PLAY',seat.make([x.id for x in f[0].line]), 'rest',seat.rest)
        else: m.foe_step()
        if seat.rest and m.mover==seat.seat: print('  THEN',seat.answered())
    while m.mover!=seat.seat: m.foe_step()
    print(seat.report()); t=time.time(); print(thinking.think(seat,4.0)); print(round(time.time()-t,2),'s')
