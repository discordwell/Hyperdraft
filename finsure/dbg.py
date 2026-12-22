import sys
from one import at, see, C, X
from src.ai.finance import win as W, mind as M
import time
f,r,m = at('out/part.jsonl','out/part.count',1030,6)
for n in (2000,4000,8000,16000):
    s=W.Search(r['seat'],n,[]); t=time.process_time(); l=s.line([W.blind(f,r['seat'])]); print(n, bool(l), s.nodes, time.process_time()-t)
print(M.LEVELS['hard'])
f,r,m = at('out/part.jsonl','out/part.count',1010,12); me=r['seat']
for care,n in ((2000,8000),(500,8000),(2000,40000)):
    t=time.process_time(); s=W.Shelter(me,n,W.unseen_orders(f,me),care); l=s.lines([W.blind(f,me)],8); print(care,n,len(l),s.nodes,time.process_time()-t, l[:2])
from src.ai.finance.search import Line
