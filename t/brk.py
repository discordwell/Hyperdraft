import random, sys
sys.path.insert(0,'.'); sys.path.insert(0,'tests/table')
from tests.table.test_match import begin, enabled
m=begin("hearthstone",17); rng=random.Random(0)
while True:
    while m.foe_step(): pass
    if len(enabled(m))>2: break
    m.act(rng.choice(enabled(m)).id)
mv=enabled(m)[0]; print(mv.id, mv.kind, m.rules.port.decision(m.game))
real=m.rules.port.apply
def f(g,a):
    print("apply", a.id); return 1/0 if a.id==mv.id else real(g,a)
m.rules.port.apply=f
print(repr(m.act(mv.id)), m.faults)
