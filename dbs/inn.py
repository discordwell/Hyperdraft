import sys,collections; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.cards.cube import CUBE
from src.ai.draft.drafter import whole
def one(j):
    s,lv=j; return lv,[set(whole(*d[:2])) for d in P.drafted(s,14,2,eyes=(lv,))]
if __name__=='__main__':
    c={'hard':collections.Counter(),'regular':collections.Counter()}
    with Pool(4) as p:
        for lv,ds in p.imap_unordered(one,[(s,lv) for s in range(40000,40060) for lv in c]):
            for d in ds: c[lv].update(d)
    names=[n if isinstance(n,str) else n.name for n in CUBE]
    for lv in c: print(lv,'in no deck:',len([n for n in names if not c[lv][n]]),'Boros Charm in',c[lv]['Boros Charm'],'of 240 decks')
    print('in no deck of either:',[n for n in names if not c['hard'][n] and not c['regular'][n]])
