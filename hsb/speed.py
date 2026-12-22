import sys, os, time, random
sys.path.insert(0, os.getcwd())
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game
from src.ai.hearthstone import bot as B
t=time.process_time(); out=[]
for a,b,s in (('Mage','Priest',5),('Warrior','Rogue',6)):
    g=new_game((decks.deck(a),decks.deck(b)),s); bots=[B.Bot(i,'hard',random.Random(s*7+i)) for i in (0,1)]
    while not g.over and g.turn<14: g.do(bots[g.seat].move(g))
    out.append((g.turn,g.sides[0].life,g.sides[1].life))
print(out, round(time.process_time()-t,2),'s')
