import sys,random; sys.path.insert(0,'~/wt/strong-scp')
from tests.ai.scp.test_reading import *
for n, game in enumerate(places(3)):
    s=game.site; read=reading(s); world=s.clone(); redeal(world, THIEVES, random.Random(n), dict.fromkeys(read,0.0))
    for p in s.laid():
        if s.cells[p].card not in s.seen and world.cards[world.cells[p].card].kind==MONSTER:
            print(n,p,s.to_move(),s.cells[p].card,world.cells[p].card,s.hidden_from(1,s.cells[p].card),s.watch, s.asks, s.turn); break
    else: continue
    break
