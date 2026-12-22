import sys,random; sys.path[:0]=['.','tests/table']
from test_depths import sea
from src.engine import depths_core as C
from src.engine.depths_core import *
from src.ai.depths import think as T
from src.ai.depths.win import Win
from src.cards.depths.fleets import CARDS,FLEETS
names=[c.name for c in FLEETS['wolfpack'].cards]; boats=[n for n in set(names) if CARDS[n].kind==C.BOAT]
rng=random.Random(1); found=[]
for t in range(4000):
    s=C.new_sea((FLEETS['deep'],FLEETS['wolfpack']),1)
    mine=rng.sample(sorted(boats),rng.choice((1,2,3)))
    for n in mine:
        b=s.put(1,CARDS[n],rng.randint(CARDS[n].top,CARDS[n].floor),n); b.fresh=False
    s.sides[1].hand=[C.Held('h'+str(i),CARDS[n]) for i,n in enumerate(rng.sample(sorted(set(names)),rng.choice((1,2))))]
    s.sides[1].torpedoes=rng.choice((2,3,5)); s.sides[1].sonar=rng.choice((0,1,2)); s.sides[0].hand=[]
    f=s.boats['f0']; f.found=f.known=True; f.damage=f.card.hull-rng.randint(4,11); s.active=1; s.turn=2
    if Win(s.copy(),True).found(s.copy(),40,lambda:False):
        v=T.carry_on(s.copy(),0,1)
        if v>.02: found.append((len(mine)+len(s.sides[1].hand),v,mine,[(n,s.boats[n].depth) for n in mine],[h.card.name for h in s.sides[1].hand],f.left,f.depth,s.boats['f1'].depth,s.sides[1].torpedoes,s.sides[1].sonar))
found.sort(key=lambda x:(x[0]>3,-x[1])); print(len(found)); [print(x) for x in found[:8]]
