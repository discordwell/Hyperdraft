import random,sys
sys.path.insert(0,'.')
from src.engine.hearthstone_core import CARDS
from src.table.game import Setup
from src.table.match import Match
from tests.table.test_guest import moves_of
from collections import Counter
print([ (d.name,d.cls) for d in CARDS.values() if d.is_trap])
m=Match("2"*16, Setup("hearthstone",("Mage","Paladin"),0,"regular",3,{},1)); r=random.Random(0); c=Counter()
for _ in range(400):
    if m.ended: break
    ms=moves_of(m); c.update(x.kind for x in ms); [print(x.kind,x.label) for x in ms if 'face down' in x.label][:0]
    m.act(r.choice(ms).id,m.mover)
print(c,m.ended, m.seats)
