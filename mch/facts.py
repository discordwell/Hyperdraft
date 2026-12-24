import sys
sys.path.insert(0,'~/wt/hints')
from src.engine import minecraft_core as C
from src.cards.minecraft.world import DECKS
def W(turn,a='raider',b='miner'):
    w=C.new_world((DECKS[a],DECKS[b]),1); w.turn=turn; w.me=turn%2
    for s in w.seats: s.mats=[9]*5
    return w
def P(w,seat,name,place,fresh=False):
    m=C.raise_token(w,seat,name,place); w.ask=None; m.fresh=fresh; return m
# 1 closed base
w=W(4); 
for n,sq in(('Torch','sq3'),('Torch','sq5'),('Wall','sq1')): P(w,1,n,sq)
print('dark empty after closing', [q for q in range(9) if not w.grid[1][q] and not C.square_lit(w,1,q)])
# 2 hidden creeper hit by mob / by you
w=W(2); w.me=0
c=P(w,1,'Hidden Creeper','foe8'); z=P(w,0,'Hollowed Villager','lane2')
g=P(w,1,'Zombie','lane2')
C.apply(w,('strike',z.id,c.id)); print('creeper dead',c.id not in w.pieces,'villager dead',z.id not in w.pieces,'seat0 hp',w.seats[0].hp)
w=W(2); c=P(w,1,'Hidden Creeper','foe8'); C.apply(w,('hit',2,c.id)); print('you hit creeper: hp',w.seats[0].hp, c.id in w.pieces)
# iron golem vs crusader, flyers
w=W(0); g=P(w,1,'Iron Golem','lane0')
for n in('Wither','Whispering Wraith','Ender Dragon','Phyrexian Crusader','Phantom','Atraxa, Grand Unifier','Shadow Crawler','Allay Courier'):
    m=P(w,0,n,'lane2'); print(n,C.targets_of(w,m)); C.send_home(w,m)
# bed two sword strikes
w=W(0); C.apply(w,('craft','sword',None)); C.apply(w,('hit',1,'base')); print('bed',C.bed(w,1).hp)
w.seats[0].acted=False; C.apply(w,('hit',1,'base')); print('bed',C.bed(w,1))
# fog roll + sleep stealer by day into a lit base
w=W(0,'horrors'); s=w.seats[0]
f=next(c for c in w.names if c[0]=='a' and w.names[c]=='Fog Roll'); z=next(c for c in w.names if c[0]=='a' and w.names[c]=='Sleep-Stealer')
s.hand=[f,z]; P(w,1,'Torch','sq4'); C.apply(w,('play',f,None)); C.apply(w,('play',z,'foe8')); w.seats[1].hp=0; C._settle(w); print('over',w.over,w.cause)
# reinforcements + wolf
w=W(0,'builder'); P(w,0,'Village Guard','lane0');P(w,0,'Village Guard','lane0'); p=P(w,0,'Wolf Pack','lane0'); print('wolf',C.power(w,p))
# cave trips
w=W(0,'miner')
print([C.yields(w,0,2)]+[ (C.deepen(w,0,2),C.yields(w,0,2))[1] for _ in(1,2)])
