"""duel.py A B SECONDS PROCS SEED OUT   A against B on the table's clock over all pairings, each deal from both seats; a pair of matches is finished once begun"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from math import sqrt
A,B,secs,procs,seed,out=a[0],a[1],float(a[2]),int(a[3]),int(a[4]),a[5]
def work(k):
    rng=random.Random(seed*1000+k); end=time.time()+secs; pairs=[(x,y) for x in NAMES for y in NAMES]; r=[]; rng.shuffle(pairs); n=0
    while time.time()<end:
        d=list(pairs[n%16]); n+=1; s=rng.getrandbits(30)
        for me in (0,1):
            g=game([A,B] if me==0 else [B,A],d,s); g['me']=me; r.append(g)
            with open(f'{out}.{k}','a') as f: f.write(json.dumps(g)+'\n')
    return r
if __name__=='__main__':
    with get_context('fork').Pool(procs) as p: r=[g for q in p.map(work,range(procs)) for g in q]
    w=[(g['winner']==g['me']) if g['winner'] is not None else .5 for g in r]; n=len(w); p_=sum(w)/n; pairs=[w[i]+w[i+1] for i in range(0,n-1,2)]
    print(f'{A} v {B}: {100*p_:.1f} of 100 +-{196*sqrt(p_*(1-p_)/n):.1f} in {n} matches, undecided {sum(x==.5 for x in w)}')
    for name,i in ((A,0),(B,1)):
        t=sorted(x for g in r for x in g['spent'][g['me']^i]); print(f'{name}: waits {len(t)}, mean {sum(t)/len(t):.2f}, median {t[n and len(t)//2]:.2f}, 99th {t[int(.99*len(t))]:.2f}, slowest {t[-1]:.2f}')
