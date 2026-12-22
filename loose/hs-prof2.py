import sys,time,random,cProfile,pstats; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES); r=random.Random(1)
def go():
    for s in range(5):
        a,b=r.sample(C,2); g=new_game((decks.deck(a),decks.deck(b)),s); bots=[B.Bot(i,'hard',random.Random(i)) for i in (0,1)]
        while not g.over and g.turn<60: g.do(bots[g.seat].move(g))
t=time.process_time(); go(); print(time.process_time()-t); r=random.Random(1)
cProfile.run('go()','/tmp/p'); pstats.Stats('/tmp/p').sort_stats('tottime').print_stats(26)
