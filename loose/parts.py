import sys; sys.path.insert(0,'.')
import src.engine.clankers_core as K
from collections import Counter
used=Counter()
K.card('Sparkbot')
for n,d in K.DECKS.items():
    for x,k in (d.cards.items() if hasattr(d.cards,'items') else Counter(d.cards).items()): used[x if isinstance(x,str) else x.name]+=k
for kind in ('weapon','armour','gadget','chassis','machine'):
    print('==',kind)
    for n in sorted(used):
        c=K.card(n)
        if c.kind==kind: print(' ',n,'|',c.cost,c.power,c.body,'size',c.size,'drone' if c.drone else '','|',K.says(c),'| on',sorted(c.on),'| acts',[a.words for a in c.acts],'| hard',c.hard, '| flags',getattr(c,'flags',None))
