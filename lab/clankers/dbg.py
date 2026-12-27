import lite,sys,random
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
s=C.new_game(1,'forge','ethos'); s.log=None
bots=[B.Bot('p1',B.HARD,random.Random(8)),B.Bot('p2',B.HARD,random.Random(9))]
while s.turn<3: i,_=C.to_move(s); C.do(s,bots[i].move(s))
b=bots[0]; print(b.plan, C.moves(s))
root=C.clone(s); B.deal_hidden(root,0,b.rng)
L=b._beam(root,18,9); L.sort(key=lambda x:-x.score)
for l in L[:6]:
    print(round(l.score,2),l.moves,[ (round(x[0],2),x[1]) for x in B.attacks(l.s,b.w,3,0.)], b._finish(l.s))
