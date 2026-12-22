import sys,time,random,cProfile,pstats,os
sys.path.insert(0,os.getcwd())
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES)
rng=random.Random(1)
def go(n):
    t=time.process_time();T=0
    for s in range(n):
        a,b=rng.sample(C,2)
        g=new_game((decks.deck(a),decks.deck(b)),s); g=B.quick(g,120); T+=g.turn
    d=time.process_time()-t
    return 1000*d/n, T/n
print('quick ms/match, turns',go(40))
if '-p' in sys.argv:
    p=cProfile.Profile();p.runcall(go,30);pstats.Stats(p).sort_stats('tottime').print_stats(28)
# hard
t=time.process_time();n=0
for s in range(3):
    a,b=rng.sample(C,2); g=new_game((decks.deck(a),decks.deck(b)),s); bots=[B.Bot(i,'hard',random.Random(i)) for i in (0,1)]
    while not g.over and g.turn<120:
        if g.phase=='main' and bots[g.seat].turn!=g.turn: n+=1
        g.do(bots[g.seat].move(g))
print('hard s/match',(time.process_time()-t)/3,'turns',n/3)
