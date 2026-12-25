import random,sys
sys.path.insert(0,'.')
from tests.table.matches import *
from src.table.guest import Guest,Seat,new_code
for game in GAMES:
    n=0; got=[]
    for seed in range(3):
        m=seat_two(game,seed); c=Seat(m,Guest(new_code())); rng=random.Random(seed)
        for _ in range(40):
            if m.ended: break
            a=rng.choice(enabled(m,m.mover))
            if not c.mine: m.act(a.id,m.mover); continue
            played,why=c.make([a.id,"whatever"])
            if m.turned_up and c.mine: n+=1; got.append((why or '')[:30])
    print(game,n,set(got))
