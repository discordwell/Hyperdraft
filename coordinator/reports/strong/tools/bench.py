import sys,os,time,random
sys.path.insert(0,os.getcwd())
from pathlib import Path
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone.judge import Judge
from src.ai.hearthstone.master import carried_on
J=Judge.load(Path(sys.argv[1])); C=sorted(decks.CLASSES); rng=random.Random(1)
n=int(sys.argv[2]); t=time.process_time()
for s in range(n):
    a,b=rng.sample(C,2); carried_on(new_game((decks.deck(a),decks.deck(b)),s),0,J,120)
print('ms a match',1000*(time.process_time()-t)/n)
