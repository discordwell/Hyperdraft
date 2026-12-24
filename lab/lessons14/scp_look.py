import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
import collections
c=collections.Counter()
for seed in range(int(sys.argv[1]),int(sys.argv[2])+1):
    said=[]; why=L.play('scp','regular',seed,said.append)
    where=[x[2:6] for x in said if 'door is closed' in x and 'No-Name' in x]
    c[('held' if why is None else why.split(':')[0],tuple(where)[:2])]+=1
    if where: print(seed,why,where,len(said))
for k,v in c.most_common(): print(v,k)
