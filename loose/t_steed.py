import sys, time; sys.path.insert(0,'~/wt/hearthstone-balance-fix')
from tests.table.test_hearthstone import *
from src.ai.hearthstone import bot as B
from src.table.games import hearthstone as H
from src.ai.hearthstone.port import SEATS
game=before_the_steed(); g=game.core; end=[a for a in HAND.legal(game,HAND.decision(game)) if a.id=='end']
line=tuple(m for a in end for m in HAND.moves(a)); me=0; J=H.judge(H.GUIDE); print('REPLY',H.REPLY,'FAR',B.FAR)
for seed in range(1,13):
    out=[]
    for n in (H.REPLY, H.REPLY*3, H.REPLY*10):
        t=time.time(); out.append((B.slain(g,me,line,J,n,seed), round(time.time()-t,2)))
    x=B.reached(g,me,line,seed)
    if x.active==me and not x.over: x=B.quick_turn(x,J); x.over or x.end_turn()
    print(seed,out, [c.key for c in x.sides[1].hand], x.sides[1].mana, [m.key for m in x.sides[1].board], 'me', x.sides[0].life, [m.key for m in x.sides[0].board])
print('--- how often the look misses, 60 deals')
for n in (1500, 3000, 4500):
    t=time.time(); r=[B.slain(g,me,line,J,n,s) for s in range(100,160)]; print(n, r.count(False), 'missed of', sum(x is not None for x in r), round(time.time()-t,2),'s')
from src.table.thinking import *
match = seated(game, guest=0); chair = Seat(match, Guest(new_code()))
for sec in (4.0, 25.0):
    print(sec, [l for l in think(chair, sec, end).splitlines() if 'win at once' in l][:2])
