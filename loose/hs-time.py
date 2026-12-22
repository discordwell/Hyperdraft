import sys,time,random; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES); r=random.Random(1)
t=time.process_time(); n=0; turns=0
for s in range(40):
    a,b=r.sample(C,2); g=B.quick(new_game((decks.deck(a),decks.deck(b)),s),120); turns+=g.turn
print('quick match', (time.process_time()-t)/40, 'per turn', (time.process_time()-t)/turns)
tt=[];lines=[]
for s in range(12):
    a,b=r.sample(C,2); g=new_game((decks.deck(a),decks.deck(b)),s)
    bots=[B.Bot(i,'hard',random.Random(i)) for i in (0,1)]
    while not g.over and g.turn<60:
        t=time.process_time(); m=bots[g.seat].move(g); tt.append(time.process_time()-t); g.do(m)
tt.sort(); print('hard: per match', sum(tt)/12, 'max', tt[-1], '99%', tt[int(len(tt)*.99)], 'mean of searches', sum(x for x in tt if x>.005)/max(1,sum(x>.005 for x in tt)))
