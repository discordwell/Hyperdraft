import sys
exec(open('~/lab/cats-even/anf.py').read().split("print(len(G),'matches')")[0])
from collections import Counter
W=lambda g,s:1. if g[0][2+s]>g[0][3-s] else 0. if g[0][2+s]<g[0][3-s] else .5
Q=dd(lambda:[0,0]);X=dd(Counter);Z=dd(lambda:[0,0]);U=dd(lambda:[0,0])
for g in G:
    for s in(0,1):
        k,o=g[0][s],g[0][1-s];sick=any(t[5+s][4]>t[5+s][5] for t in g[1]);Q[D[k],D[o],sick][0]+=1;Q[D[k],D[o],sick][1]+=W(g,s)
        for t in g[1]:
            me=t[2] if t[1]==s else t[7]
            if J[me] in('Burglar','Pancake','Inkblot','Duchess') and t[8]==s and t[9] and t[9][0]=='C':X[D[k],J[me]][J[int(t[9][1])] if t[9][1]!='-1' else 'nobody']+=1
for k in ('Naptime','Shadow','Greg','Denial'):
    print(k,{o:[f'{Q[k,o,b][1]/max(1,Q[k,o,b][0]):.2f}({Q[k,o,b][0]})' for b in(True,False)] for o in D if o!=k})
for k,c in X.items():print(k,sum(c.values()),[(a,round(b/sum(c.values()),2)) for a,b in c.most_common(9)])
