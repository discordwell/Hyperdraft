import sys; sys.path.insert(0,'.')
from tests.finance.table import *
from src.table.games.finance import GAME
f=table([("Hare",1),"Fox"],["Fox"]); 
print(*GAME.board(f,'P1' if False else __import__('src.ai.finance.port',fromlist=['SEATS']).SEATS[0])['tape'],sep='\n')
f=table(["Hawk"],[("Fox",2),"Dove"]); f.seats[0].floor[0].words=frozenset(f.seats[0].floor[0].words)|{C.ONE_DAY}
b=GAME.board(f,__import__('src.ai.finance.port',fromlist=['SEATS']).SEATS[1])
print(*b['tape'],sep='\n'); print(b['you']['rate'],b['foe']['rate'])
