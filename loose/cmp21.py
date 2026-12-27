import sys; sys.path.insert(0,'~/wt/scp')
from src.cards.scp.site import DECKS
from src.engine.scp_core import BOOK
import collections
bad=0
for l in open('~/lab/scp21/cc/decks.txt'):
    a=l.split()
    if not a: continue
    want=collections.Counter(c.key for c in DECKS[a[0]].cards); got=collections.Counter({t.split('=')[0].rstrip('_'):int(t.split('=')[1]) for t in a[3:]})
    print(a[0], want==got, a[2]==DECKS[a[0]].boss.key); 
for l in open('~/lab/scp21/cc/cards.txt'):
    a=l.split(); c=BOOK[a[0].rstrip('_')]; v=list(map(int,a[1:]))
    if (c.cost,c.need,c.worth,c.strength,c.bite,c.power)!=(v[2],v[3],v[4],v[6],v[7],v[9]): print('differs',a[0],v,c.cost,c.need,c.worth,c.strength,c.bite,c.power)
