"""The ceiling of drafting: a seat that sees every pack and knows how the others choose.  oracle.py PODS PROCS"""
import sys; sys.path.insert(0,'.')
from foresee_ import *
class Seer(Fore):
    def __init__(s,seed,foes=1.0,wide=14): super().__init__(seed,wide=wide,foes=foes)
    def choose(s,p):
        t=min(p.take,len(p.pack)); first=s.d.choose(p.pack,t,p.part,p.number)
        if len(p.pack)<=p.take: return first
        w=([list(f) for f in p.front],[clone(o) for o in p.others],p.packs)
        best=max([tuple(first)]+[tuple(c) for c in combinations(s.top(p),t)],key=lambda c:lead(p,s.d,w,c,s.foes)); s.changed+=set(best)!=set(first); return list(best)
KINDS2={'hard':KINDS['hard'],'sees, own deck':lambda s:Seer(s,foes=0.0),'sees, and spoils theirs':lambda s:Seer(s)}
def job2(x): t=time.process_time(); r=pod(x[1],KINDS2[x[0]]); return x,r,time.process_time()-t
if __name__=='__main__':
    from multiprocessing import Pool
    n,k=int(sys.argv[1]),int(sys.argv[2]); got={a:{} for a in KINDS2}; cpu=0
    with Pool(k) as pool:
        for (a,s),r,t in pool.imap_unordered(job2,[(a,s) for s in range(n) for a in KINDS2]): got[a][s]=r; cpu+=t
    for a in KINDS2:
        d=[r[0]-r[1] for r in got[a].values()]; b=[got[a][s][0]-got[a][s][1]-(got['hard'][s][0]-got['hard'][s][1]) for s in got[a]]
        print(f'{a:24} mine {S.mean(r[0] for r in got[a].values()):.2f} others {S.mean(r[1] for r in got[a].values()):.2f} lead {S.mean(d):+.2f}; over hard {S.mean(b):+.2f} (+-{2*S.stdev(b)/len(b)**.5:.2f}); other picks {S.mean(r[2] for r in got[a].values()):.1f} of 21')
    print(f'{cpu/n:.0f} s a pod')
