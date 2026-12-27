"""ablate.py: which group of everyday words helps, held out, alone on top of each game's own list"""
import sys; from lib import *; import loo, same_try
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
groups=defaultdict(list)
for k,v in same_try.COMMON.items(): groups[v].append(k)
own={g:wiki('now',g).get('same',{}) for g in G}
def val(g,names):
    m={k:own[g].get(v,v) for v in names for k in groups[v] if k not in own[g]}
    n,a,b=loo.run(g,same_try.FORMS({**m,**own[g]})); return a,b
with ThreadPoolExecutor(5) as ex:
    base={g:f for g,f in zip(G,ex.map(lambda g: val(g,[]),G))}
    jobs=[(v,g) for v in groups for g in G]
    res=dict(zip(jobs,ex.map(lambda j: val(j[1],[j[0]]),jobs)))
print('base',base)
for v in groups:
    d=[(res[v,g][0]-base[g][0],res[v,g][1]-base[g][1]) for g in G]
    print(f"{v:9} top {sum(x for x,_ in d):+d} three {sum(y for _,y in d):+d}  {d}")
