import numpy as np
import fit2 as fit
from pick2 import OUT, IN, many, keys, base, eff
i={k:n for n,k in enumerate(keys)}; R=[]
for m in range(0,6):
    for o in many(OUT,m):
        for a in many(IN,m):
            for s in range(4):
                z=base+sum((-k*eff[c] for c,k in o.items()),0)+sum((k*eff[c] for c,k in a.items()),0)+(s*eff['Swamp'] if s else 0)
                q=100/(1+np.exp(-z)); ok=np.ones(q.shape[1],bool)
                for l in ('hard','regular'):
                    ok&=(q[i['azorius',l]]<65)&(q[i['golgari',l]]<65)&(q[i['red',l]]>35)
                    ok&=(q[i['izzet',l]]<66)&(q[i['jeskai',l]]>36)
                ok&=q[i['landfall','hard']]>24
                R.append((ok.mean(),q.mean(1),{**{c:-k for c,k in o.items()},**a,**({'Swamp':s} if s else {})}))
R.sort(key=lambda r:-r[0])
for c,p,d in R[:12]:
    print('LIST',round(c,2),d); 
    for l in ('hard','regular'): print('LIST    ',l,' '.join(f'{f} {p[i[f,l]]:.0f}' for f in fit.FOES))
