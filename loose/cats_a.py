import sys,random,time
sys.path.insert(0,'~/wt/cats')
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table import telling
from src.ai.cat_house import bot as B
from src.engine import cat_house as E
m=Match('1'*16,Setup('cats',('Couch Empire',"Greg's Diary"),0,'regular',5))
rng=random.Random(1)
for _ in range(6):
    while m.foe_step(): pass
    m.act(rng.choice(m.legal()).id)
while m.foe_step(): pass
print(m.rules.tell(m.board())); print(telling.listed(m.legal()))
for s in m.steps[-6:]: print(s.by,s.label)
print(m.rules.unseen(m.game,m.you,'p2'))
g=m.game.__class__
m=Match('1'*16,Setup('cats',('Couch Empire',"Greg's Diary"),0,'regular',5))
t=time.time()
v=[m.rules.play_out(m.game.copy(),'p1',i) for i in range(10)]
print(v,(time.time()-t)/10)
