import itertools, numpy as np
import fit2 as fit
from pick2 import OUT, IN, many, keys, base, eff
i={k:n for n,k in enumerate(keys)}; best=[]; n=0
for m in range(0,6):
    for o in many(OUT,m):
        for a in many(IN,m):
            for s in range(4):
                z=base+sum((-k*eff[c] for c,k in o.items()),0)+sum((k*eff[c] for c,k in a.items()),0)+(s*eff['Swamp'] if s else 0)
                p=100*(1/(1+np.exp(-z))).mean(1); n+=1; best.append((p[i['red','regular']],p[i['azorius','regular']],p[i['golgari','regular']],p[i['izzet','regular']],p[i['jeskai','regular']],p[i['landfall','hard']],o,a,s))
print('LISTS',n,'red regular at best',[round(x,1) for x in max(best,key=lambda x:x[0])[:6]],max(best,key=lambda x:x[0])[6:])
ok=[b for b in best if b[0]>35 and b[1]<65 and b[2]<65]
print('LISTS that bring all three under 65 on Regular:',len(ok)); 
for b in sorted(ok,key=lambda b:-b[0])[:6]: print('LISTS',[round(x) for x in b[:6]],b[6:])
