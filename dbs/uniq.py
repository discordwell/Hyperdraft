"""ready decks, every pairing with deals of its own: uniq.py OUT FROM:TO level procs (deal numbers a pairing)"""
import sys,json,itertools; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/dbs'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
from src.cards.cube.decks import DECKS
import ready
if __name__=='__main__':
    out,(lo,hi),lv,procs=sys.argv[1],map(int,sys.argv[2].split(':')),sys.argv[3],int(sys.argv[4])
    prs=list(itertools.combinations(DECKS,2)); how,_,ds=(sys.argv[5] if len(sys.argv)>5 else 'all:').partition(':'); ds=set(ds.split(',')); take=lambda q: how=='all' or bool(ds&set(q))==(how=='with')
    with Pool(procs) as p, open(out,'a') as f:
        for r in p.imap_unordered(ready.job,[(a,b,200000+s*100+i,lv) for s in range(lo,hi) for i,(a,b) in enumerate(prs) if take((a,b))],chunksize=1):
            for m in r: f.write(json.dumps(m)+'\n'); f.flush()
