import sys,tracemalloc,resource; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
import src.ai.depths.win as W
P=[start for l in open('/tmp/suredepths/out/duel2.0') for x in [json.loads(l)] for start,_,_,_ in turns(x)]
r0=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss; t=time.time(); mx=0
for s in P:
    w=W.Win(s); w.found(s,int(__import__('os').environ.get('N','1500')),lambda:False); mx=max(mx,len(w.missing))
print('entries',mx,'rss before',r0//1024,'after',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB, %.1f s for %d turns'%(time.time()-t,len(P)))
