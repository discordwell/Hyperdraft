import sys,time; root=sys.argv[1]; sys.path[:0]=[root,root+'/scripts/table',root+'/scripts/cube']
import foretold as F, statistics
from src.table.games import _draft_board as B
spent=[]; real=B.fight
def timed(*a):
    t=time.process_time(); r=real(*a); spent.append(((time.process_time()-t)*1000,len(r['lanes']))) ; return r
B.fight=timed
for seed in range(1,40):
    for _ in F.draft(seed,'quick'): pass
ms=sorted(m for m,_ in spent); print(len(ms),'median %.1f ms, 90%% %.1f, 99%% %.1f, most %.1f'%(statistics.median(ms),ms[int(.9*len(ms))],ms[int(.99*len(ms))],ms[-1]))
