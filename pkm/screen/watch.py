import json,sys
sys.path.insert(0,'~/wt/pokemon')
from src.table.game import Setup
from src.table.match import Match
import src.table.games.pokemon as P
from src.ai.core.uncollected import uncollected
import random
decks=(sys.argv[1],sys.argv[2]); seed=int(sys.argv[3])
m=Match('x',Setup('pokemon',decks,0,'regular',seed))
G=P.GAME
bot=G.bot(m.you,decks[0],'regular',seed)
n=0
size=[]
while m.ended is None and n<int(sys.argv[4]):
    n+=1
    if m.bot_to_move: m.foe_step(); continue
    d=G.port.decision(m.game)
    a=bot.decide(m.game,d,G.port)
    m.act(a.id)
for s in m.steps:
    size.append(len(json.dumps(s.board)))
    print(s.n,s.by,s.kind,'|',s.label,'|',s.source,s.targets,s.placement)
    for b in s.beats:
        b=dict(b); b.pop('arts',None); print('      ',b)
print(max(size),sum(size)/len(size))
json.dump([s.board for s in m.steps][-30:],open('/tmp/pkm/screen/boards.json','w'))
