"""each pairing: how even, how long, how often the lead changes hands, how often the winner was well behind: firstm.py LINES..."""
import sys,json,collections
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
P=collections.defaultdict(list)
for m in R:
    a,b=m['pairs']; k=tuple(sorted((a,b))); s=1 if a==k[0] else -1
    L=[x*s for x in m['lead']]; w=(m['won']==0)==(a==k[0])
    ch=0; last=0
    for x in L:
        t=1 if x>1.0 else -1 if x<-1.0 else 0
        if t and last and t!=last: ch+=1
        if t: last=t
    worst=min((x if w else -x) for x in L) if L else 0
    P[k].append((w,m['turns'],ch,worst<-3,len(m['cast'][0])+len(m['cast'][1])))
A=[x for v in P.values() for x in v]
print('all',len(A),'turns',sum(x[1] for x in A)/len(A),'changes',round(sum(x[2] for x in A)/len(A),2),'from behind',round(100*sum(x[3] for x in A)/len(A)))
for k,v in sorted(P.items(),key=lambda e:-sum(x[2] for x in e[1])/len(e[1])):
    n=len(v); print(*k,n,'win',round(100*sum(x[0] for x in v)/n),'turns',round(sum(x[1] for x in v)/n,1),'changes',round(sum(x[2] for x in v)/n,2),'behind',round(100*sum(x[3] for x in v)/n),'cards',round(sum(x[4] for x in v)/n,1))
