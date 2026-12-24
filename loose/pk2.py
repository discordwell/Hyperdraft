import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
def sense(m,moves,told):
    if told.startswith('Answer') or 'Generator' in told:
        b=m.board(); print(told); print([(x.label,x.kind,x.source,x.targets,x.placement) for x in m.legal()]); print(b['ask'], b['phase'], b['active'])
L.play('pokemon','regular',28,sense=sense,decks=('Miraidon','Festival'))
