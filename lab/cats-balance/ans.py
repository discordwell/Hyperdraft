import sys
from collections import defaultdict as dd
exec(open('~/lab/cats-balance/anf.py').read().split("print(len(G),'matches')")[0])
A=dd(lambda:[0,0]);B=dd(lambda:[0,0,0,0,0,0]);Le=dd(lambda:[0,0])
for g in G:
    for s in(0,1):
        k=g[0][s];w=g[0][2+s]>g[0][3-s]
        for t in g[1]:
            q='1-5' if t[0]<6 else '6-10'
            if t[1]!=s:
                A[k,w,q,t[3]][0]+=1;A[k,w,q,t[3]][1]+=t[8]==s
            else:Le[k,w,q][0]+=1;Le[k,w,q][1]+=t[8]==s
            if t[0]==10:
                b=B[k,w];b[0]+=1
                for i in range(3):b[1+i]+=t[5+s][2+i]
                b[4]+=t[5+s][0];b[5]+=t[6-s][0]
for k in range(6):
    print(D[k])
    for w in(True,False):
        b=B[k,w];n=max(1,b[0])
        print('  won ' if w else '  lost','took their leads (couch/sun/bowl) '+'  '.join(q+' '+'/'.join(f'{100*A[k,w,q,p][1]/max(1,A[k,w,q,p][0]):.0f}({A[k,w,q,p][0]})' for p in range(3)) for q in('1-5','6-10')),' won own leads '+' '.join(f'{100*Le[k,w,q][1]/max(1,Le[k,w,q][0]):.0f}' for q in('1-5','6-10')),f' before round 10: couch {b[1]/n:.1f} sun {b[2]/n:.1f} bowl {b[3]/n:.1f}, {b[4]/n:.0f} points to {b[5]/n:.0f}')
