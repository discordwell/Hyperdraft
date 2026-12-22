import sys; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft.drafter import whole
from multiprocessing import Pool
def f(j):
    lv,k=j; d=P.drafted(k,14,2); m=P.match((whole(*d[0][:2]),whole(*d[1][:2])),77+k,(lv,'hard:plays=0')); return lv,m['won'],m['turns'],m['spent'],m['worst']
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap(f,[(lv,k) for lv in sys.argv[1:] for k in range(3)]): print(*r,flush=True)
