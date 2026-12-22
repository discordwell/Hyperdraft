import sys,os,time,random
sys.path.insert(0,os.getcwd())
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES); rng=random.Random(1)
for r in range(3):
    t=time.process_time()
    for s in range(100):
        a,b=rng.sample(C,2); B.quick(new_game((decks.deck(a),decks.deck(b)),s+1000*r),120)
    print(r, 'ms a match', 10*(time.process_time()-t), flush=True)
