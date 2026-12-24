import sys; sys.path.insert(0,'~/lab/m15')
from at import match
m,log=match('~/lab/critic12/ids/f35a0cb9f6f24701.json',71)
g=m.game; ms=g.mana_system; me='c000001e'
from src.engine.mana import ManaCost
for s in ms.get_untapped_mana_sources(me): print(s.land_name,s.land_id,s.fights,s.does,s.dearness,s.added, [a.options for a in s.abilities])
p=ms._plan(me,ms.get_pool(me),ManaCost.parse('{1}'),0,None,kindest=True)
print([s.land_id for s in p.tapped])
print([(a.id,a.label) for a in m.legal(m.mover)][:4])
import traceback
o=ms.pay_cost
def pc(*a,**k):
    print('PAY',a,k); r=o(*a,**k); print([x for x in g.state.zones['battlefield'].objects if g.state.objects[x].state.tapped]); return r
ms.pay_cost=pc
print(m.act(log[71]))
