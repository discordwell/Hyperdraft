import sys; from lib import *; import loo, same_try
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
groups=defaultdict(list)
for k,v in same_try.COMMON.items(): groups[v].append(k)
own={g:wiki('now',g).get('same',{}) for g in G}
C=[c.split() for c in sys.argv[1].split(',')]
def val(j):
    g,names=j
    m={k:own[g].get(v,v) for v in names for k in groups[v] if k not in own[g]}
    n,a,b=loo.run(g,same_try.FORMS({**m,**own[g]})); return a,b
with ThreadPoolExecutor(5) as ex: R=list(ex.map(val,[(g,c) for c in C for g in G]))
for i,c in enumerate(C):
    r=R[i*6:i*6+6]; print(' '.join(c) or '-',sum(a for a,_ in r),sum(b for _,b in r),r)
