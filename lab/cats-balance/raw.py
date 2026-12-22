import sys
from collections import defaultdict
D='Couch Naptime Snack Shadow Greg Denial'.split();me=int(sys.argv[2]);T=[l.split()[1:] for l in open(sys.argv[1]+'.txt')]
c=defaultdict(lambda:[0,0])
for l in open(sys.argv[1]+'.out'):
    f=list(map(int,l.split()))
    if len(f)<5: continue
    a,b,d,ma,mb=f
    if b==me:a,b,d,ma,mb=b,a,-d,mb,ma
    w=1 if d>0 else .5 if d==0 else 0
    for t in range(len(T)):
        for k in (b,'all'):
            x=c[t,k,ma>>t&1];x[0]+=w;x[1]+=1
for t in range(len(T)):
    print('>'.join(T[t]).ljust(22),*(f"{k if k=='all' else D[k]} {c[t,k,0][0]/c[t,k,0][1]:.2f}->{c[t,k,1][0]/c[t,k,1][1]:.2f}" for k in [i for i in range(6) if i!=me]+['all']))
