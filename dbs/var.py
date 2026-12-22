"""ready decks with cards swapped: var.py OUT N procs PAIRS SEED 'UB:Old>New;UR:Old>New'"""
import sys,json; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/dbs'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import src.cards.cube.decks as K
from src.cards.cube.decks import DECKS
if sys.argv[6]:
    for s in sys.argv[6].split(';'):
        d,x=s.split(':',1); a,b=x.split('>'); assert a in DECKS[d] and b not in DECKS[d],s; DECKS[d]=tuple(b if c==a else c for c in DECKS[d]); K.listed(d)
import ready
if __name__=='__main__':
    out,n,procs,seed=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[5])
    prs=[tuple(p.split(',')) for p in sys.argv[4].split(';')]; t={}
    with Pool(procs) as p, open(out,'a') as f:
        for r in p.imap_unordered(ready.job,[(a,b,s,__import__('os').environ.get('LV','hard')) for s in range(seed,seed+n) for a,b in prs],chunksize=1):
            for m in r:
                f.write(json.dumps(m)+'\n'); f.flush(); a,b=m['pairs']; k=(a,b) if (a,b) in prs else (b,a); w=(m['won']==0)==((a,b)==k); t.setdefault(k,[]).append(w)
    for k,v in t.items(): print(sys.argv[6] or 'as is',*k,'first named wins',round(100*sum(v)/len(v),1),len(v),flush=True)
