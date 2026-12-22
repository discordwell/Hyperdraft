"""cards.txt and decks.txt from the Python cards. gen.py [-d] (-d: decks too)"""
import sys,os; sys.path.insert(0,'~/wt/scp') if '--src' in sys.argv else sys.path.insert(0,__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC','~/scp-lab/fast')))))))))))))))))))))))
from src.cards.scp.site import *
from src.engine.scp_core import BOOK
KIND=dict(monster=0,door=1,post=2,order=3,trap=4,crew=5,gear=6,job=7,boss=8); D=dict(wall=1,shot=2,alarm=4)
with open('cards.txt','w') as f:
    for k,c in BOOK.items(): print({'static':'static_'}.get(k,k),c.side,KIND[c.kind],c.cost,c.need,c.worth,D.get(c.door,0),c.strength,c.bite,sum(D[b] for b in c.breaks),c.power,file=f)
if '-d' in sys.argv:
    from collections import Counter
    with open('decks.txt','w') as f:
        for d in SITES+CREWS: print(d.key,d.side,d.boss.key,*(f"{ {'static':'static_'}.get(k,k)}={n}" for k,n in Counter(c.key for c in d.cards).items()),file=f)
