import sys
from collections import defaultdict as dd
exec(open('~/lab/cats-balance/anf.py').read().split("print(len(G),'matches')")[0])
W=lambda g,s:1. if g[0][2+s]>g[0][3-s] else 0. if g[0][2+s]<g[0][3-s] else .5
P=dd(lambda:[0,0.]);L=dd(lambda:[0,0,0]);C=dd(lambda:[0,0.,0,0]);K=dd(lambda:[0,0.]);Z=dd(lambda:[0,0])
R=dd(lambda:[0,0.,0,0,0])
for g in G:
    T=g[1]
    for s in(0,1):
        k,o=g[0][s],g[0][1-s];w=W(g,s);P[k,o][0]+=1;P[k,o][1]+=w
        Z[k,o][0]+=1;Z[k,o][1]+=any(t[5+s][4]>t[5+s][5] for t in T)
        for t in T:
            if t[1]==s:L[k,o,w>.5][t[3]]+=1
            if t[0]==6:
                b=t[5+s][1]-t[6-s][1];K[k,o,'>1' if b>1 else '<-1' if b<-1 else '~'][0]+=1;K[k,o,'>1' if b>1 else '<-1' if b<-1 else '~'][1]+=w
            if t[0]==10 and t[1]==s:
                d=t[5+s][0]-t[6-s][0];q='ahead' if d>0 else 'behind' if d<0 else 'level';R[q,t[3]][0]+=1;R[q,t[3]][1]+=w
        for i,t in enumerate(T):
            j=t[2] if t[1]==s else t[7]
            if i+1<len(T):sw=(T[i+1][5+s][0]-T[i+1][6-s][0])-(t[5+s][0]-t[6-s][0])+.45*(9-t[0]+1)*((T[i+1][5+s][1]-T[i+1][6-s][1])-(t[5+s][1]-t[6-s][1]))
            else:sw=(g[0][2+s]-g[0][3-s])-(t[5+s][0]-t[6-s][0])
            c=C[k,o,j];c[0]+=1;c[1]+=sw;c[2]+=t[8]==s;c[3]+=w
print('round 10, whoever leads: place, how often, won')
for q in('ahead','level','behind'):
    n=sum(R[q,p][0] for p in range(3));print(' ',q,n,' '.join(f'{PL[p]} {R[q,p][0]/max(1,n):.2f} won {R[q,p][1]/max(1,R[q,p][0]):.2f}' for p in range(3)))
for k in range(6):
    for o in range(6):
        if k==o:continue
        n,w=P[k,o]
        pl=lambda x:'/'.join(f'{100*a/max(1,sum(L[k,o,x])):.0f}' for a in L[k,o,x])
        own=sorted(((C[x][1]/C[x][0],x[2]) for x in list(C) if x[0]==k and x[1]==o and C[x][0]>n/5),reverse=True)
        th=sorted(((C[x][1]/C[x][0],x[2]) for x in list(C) if x[0]==o and x[1]==k and C[x][0]>n/5),reverse=True)
        f=lambda q:', '.join(f'{J[j]} {a:+.1f}' for a,j in q)
        print(f"{D[k]} v {D[o]} {w/n:.2f}({n}) led c/s/b won {pl(True)} lost {pl(False)} | sick {Z[k,o][1]/n:.2f} them {Z[o,k][1]/n:.2f} | better at round 6: "+' '.join(f'{x} {K[k,o,x][1]/max(1,K[k,o,x][0]):.2f}({K[k,o,x][0]})' for x in('>1','~','<-1'))+f"\n    own best: {f(own[:4])}; worst {f(own[-3:])}\n    theirs best: {f(th[:4])}")
