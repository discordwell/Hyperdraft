import sys
from collections import defaultdict as dd
exec(open('~/lab/cats-balance/anf.py').read().split("print(len(G),'matches')")[0])
want=sys.argv[2]
A=dd(lambda:[0,0]);R=dd(lambda:[0,0.,0,0.]);
for g in G:
    for i,t in enumerate(g[1]):
        if J[t[2]]==want:
            s=t[1];A[J[t[7]]][0]+=1;A[J[t[7]]][1]+=t[8]!=s
            dn=t[6-s][2+t[3]]-t[5+s][2+t[3]];q='>=2' if dn>=2 else '0-1' if dn>=0 else '<0'
            w=1. if g[0][2+s]>g[0][3-s] else 0.
            R[q][0]+=1;R[q][1]+=t[8]==s
print(want,'led; they have so many more cats there:',{q:(a,round(b/a,2)) for q,(a,b,*_) in R.items()})
print(' answered by (n, took the trick):',', '.join(f'{k} {a} {b/a:.2f}' for k,(a,b) in sorted(A.items(),key=lambda x:-x[1][1]/x[1][0]) if a>=12))
