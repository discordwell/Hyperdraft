import sys,random
from src.table.match import Match
from src.table.game import Setup, table_game
from src.table import telling
from src.ai.yugioh.bot import think, REGULAR, Bot
G=table_game('yugioh')
m=Match("3"*16,Setup(game="yugioh",decks=("warrior","goat"),you=0,level="regular",seed=int(sys.argv[1])))
rng=random.Random(1); b=Bot("p1",REGULAR,rng); n=0
stop=int(sys.argv[2])
while m.ended is None and n<stop:
    if m.foe_step(): continue
    d=m.rules.hand.decision(m.game)
    a=b.decide(m.game,d,m.rules.port); m.act(a.id); n+=1
while m.foe_step(): pass
b=m.board()
print(m.rules.tell(b)); print(); print('\n'.join(telling.texts(b,set()))); print(); print(telling.listed(m.legal(m.you)))
for s in m.steps[-8:]: print(s.by,s.label)
