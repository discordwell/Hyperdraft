import sys
exec(open('~/lab/cats-even/anf.py').read().split("print(len(G),'matches')")[0])
from collections import defaultdict as dd
W=lambda g,s:1. if g[0][2+s]>g[0][3-s] else 0. if g[0][2+s]<g[0][3-s] else .5
L=[0,0];P=dd(lambda:[0,0]);H=[0,0];S=dd(lambda:[0,0]);un=dd(lambda:[0,0]);M=dd(lambda:[0,0]);T5=dd(lambda:[0,0])
for g in G:
    for t in g[1]:
        w=t[8]==t[1];L[0]+=1;L[1]+=w;P[J[t[2]]][0]+=1;P[J[t[2]]][1]+=w
        if t[0]==10:
            c=t[5][0]-t[6][0]
            if abs(c)>=4:H[0]+=1;H[1]+=W(g,0 if c>0 else 1)
        if t[0]==6:
            for s in(0,1):
                c=t[5+s][0]-t[6-s][0]
                if c>=4:T5[g[0][s]][0]+=1;T5[g[0][s]][1]+=W(g,s)
                if c<=-4:T5[g[0][s],'b'][0]+=1;T5[g[0][s],'b'][1]+=W(g,s)
    for s in(0,1):
        if any(J[x]=='MayhemIV' and t[8]==t[1] and t[1]==s for t in g[1] for x in(t[2],)):M[g[0][s],'won with'][0]+=1;M[g[0][s],'won with'][1]+=W(g,s)
print('lead wins',L[1]/L[0],'| ahead by 4 before round 10',H[1]/H[0],H[0])
print('leads that win',sorted(((round(b/a,2),k,a) for k,(a,b) in P.items() if a>300),reverse=True)[:14])
print({(D[k] if isinstance(k,int) else D[k[0]]+' behind'):(round(b/a,2),a) for k,(a,b) in T5.items()})
print({D[k[0]]:(round(b/a,2),a) for k,(a,b) in M.items()})
