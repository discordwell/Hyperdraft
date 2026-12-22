"""Tries and second looks a guest's lines get in 4 s, in positions of Hard v Hard."""
import sys,os,time; sys.path.insert(0,os.getcwd()); sys.path.insert(0,'/tmp/sdepths')
from demo import match
from src.table import thinking
from src.table.thinking import best
from src.table.guest import Seat, Guest, new_code
for a,b,seed in (("silent","wolfpack",1),("silent","wolfpack",2),("deep","wolfpack",3),("wolfpack","silent",4),("carrier","deep",5)):
    m=match(a,b,seed); seat=Seat(m,Guest(new_code())); done=set()
    while m.ended is None and m.game.sea.turn<16:
        t=m.game.sea.turn
        if m.mover==seat.seat and t>=5 and t not in done:
            done.add(t); z=time.time(); f=best(m.rules,m.game,seat.seat,seat.deck,4.0,1); z=time.time()-z
            print(a,b,seed,'turn',t,'hull',m.game.sea.boats['f0'].left, m.game.sea.boats['f1'].left, 'lines',len(f),' '.join(f'{100*w.mean:.0f}%({w.tries},{w.struck}/{w.looked})' for w in f[:4]), 'SURE' if f and f[0].sure else '', f'{z:.1f}s', flush=True)
            seat.make([x.id for x in f[0].line])
        elif m.mover==seat.seat:
            f=best(m.rules,m.game,seat.seat,seat.deck,0.5,1); seat.make([x.id for x in f[0].line])
        else: m.foe_step()
        if seat.rest and m.mover==seat.seat: seat.answered()
