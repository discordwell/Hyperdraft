import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import *
import logging; logging.basicConfig(level=logging.ERROR)
def show(m,n=99):
    for s in m.steps[-n:]:
        B=s.board; print("  ",s.n,B['step'],s.by,s.kind,'|',s.label,'|',B['you']['life'],B['foe']['life'],'st',len(B['stack']))
L=["Overgrown Tomb"]*4
m=table({"board":L+["Restless Cottage"]},{"graveyard":["Shock"],"board":["Forest"]})
print(labels(m))
for q in m.board()['cards'].values():
    if q['name']=="Restless Cottage": print(q)
