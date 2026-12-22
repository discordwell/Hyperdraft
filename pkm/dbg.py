import sys; sys.path.insert(0,'~/wt/pokemon')
from tests.ai.pokemon.test_bot import *
g = position([("Charizard ex", "RR"), "Pidgey"], [("Drakloak", ""), "Dragapult ex"], prizes=(1, 6), hand=("Boss's Orders", "Iono", "Pidgey"))
print(C.moves(g))
bot=Bot("p1","hard",random.Random(1))
from src.ai.pokemon.search import *
l=look(g.copied(),0,bot.value,bot.budget)
for k,v in l.best.items(): print(k,round(v,2),l.line[k])
