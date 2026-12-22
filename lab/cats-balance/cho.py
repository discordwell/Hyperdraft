import sys
from collections import defaultdict as dd,Counter
exec(open('~/lab/cats-balance/anf.py').read().split("print(len(G),'matches')")[0])
C=dd(Counter);N=Counter();H=dd(Counter)
for g in G:
    for t in g[1]:
        s=t[8];win=t[2] if t[1]==s else t[7];r=t[9]
        if r and r[0]=='C':
            N[win]+=1
            if r[1]=='-1':C[win]['nobody']+=1;continue
            fr,to=divmod(int(r[2]),10);half='1-5' if t[0]<6 else '6-10'
            C[win][J[int(r[1])]]+=1
            H[win][(half,PL[fr]+('>'+PL[to] if J[win]=='Duchess' else ''))]+=1
        if r and r[0]=='P':N[win]+=1;H[win][('at stake '+PL[t[3]],PL[int(r[1])])]+=1
for w in N:print(J[w],N[w],'whom:',', '.join(f'{a} {b/N[w]:.2f}' for a,b in C[w].most_common(8)),'\n    where:',', '.join(f'{a[0]} {a[1]} {b/N[w]:.2f}' for a,b in H[w].most_common(9)))
