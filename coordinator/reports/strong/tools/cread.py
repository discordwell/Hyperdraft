import sys,random,resource,time; sys.path.insert(0,'.')
from tests.table.test_guest import seat_two, moves_of
from src.table.guest import Seat, Guest, new_code
from src.table.thinking import think
m=seat_two("cats",9); c=Seat(m,Guest(new_code())); r=random.Random(5)
while not (c.mine and m.ask(c.seat)=="main" and m.game.round>=3): m.act(r.choice(moves_of(m)).id,m.mover)
a=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss; t=time.time(); s=think(c,20.0); print(s[:2600]); print('took %.1f s; memory %d -> %d MB'%(time.time()-t,a//1024,resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024))
