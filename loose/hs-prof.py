import sys,time,random,cProfile,pstats; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES); r=random.Random(1)
def go():
    for s in range(60):
        a,b=r.sample(C,2); g=B.quick(new_game((decks.deck(a),decks.deck(b)),s),120)
cProfile.run('go()','/tmp/p'); pstats.Stats('/tmp/p').sort_stats('tottime').print_stats(28)
