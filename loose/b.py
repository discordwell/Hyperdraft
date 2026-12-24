import sys,random; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L, test_lesson_lines as T
n=0
for p in range(30):
    rng=random.Random(p)
    def sense(m,lit,told):
        global n
        o=T.Over(m,lit)
        if told.startswith('The door is closed'):
            for x in lit:
                b=m.preview(x.id)['board']
                if not (type(b['you']['money']) is int and b['you']['money']<o.you['money']) and n<4:
                    n+=1; print(p,x.label,o.you['money'],b['you']['money'],b.get('run'),o.board['run'], b.get('ask'))
        return rng.choice(o.open) if rng.random()<T.STRAY else None
    L.play('scp','regular',None if p%2 else 100+p,choose=rng.choice,sense=sense)
