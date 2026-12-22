import sys,time,random; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES); r=random.Random(1)
for rnd in range(6):
    t=time.process_time(); turns=0
    for s in range(150):
        a,b=r.sample(C,2); g=B.quick(new_game((decks.deck(a),decks.deck(b)),s),120); turns+=g.turn
    print(rnd,'ms per turn', 1000*(time.process_time()-t)/turns, flush=True)
