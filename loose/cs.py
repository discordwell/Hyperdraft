import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
seed,me,foe=int(sys.argv[1]),sys.argv[2],sys.argv[3]
def sense(m,moves,told):
    b=m.board(); t=b['trick']; n=lambda l:[b['cards'][c]['name'] for c in l]
    print('   ',b['turn'],t and (t['place'],b['cards'][t['lead']]['name'] if t['lead'] else '?'),'ME',{p:n(b['you'][p]) for p in('couch','sunbeam','bowl')},b['you']['better'],b['you']['points'],'FOE',{p:n(b['foe'][p]) for p in('couch','sunbeam','bowl')},b['foe']['points'],'| hand',n(b['you']['hand']))
L.play('cats','regular',seed,print,sense=sense,decks=(me,foe))
