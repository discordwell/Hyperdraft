import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
n=[0]
def sense(m,moves,told):
    if told.startswith('Do anything else') and n[0]<1:
        n[0]+=1; b=m.board(); print([(x.label,x.kind,x.source,x.disabled_reason) for x in m.legal() if x.disabled_reason or x.kind=="ability"]); print({k:v for k,v in b['you'].items()}); print(b['turn'], b.get('stadium'), [b['cards'][c]['name'] for c in b['you']['hand']])
        a=b['cards'][b['you']['active']]; print(a)
L.play('pokemon','regular',37,sense=sense)
