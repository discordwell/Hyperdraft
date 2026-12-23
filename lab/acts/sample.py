"""sample.py GAME [n]  one match of Hard: per decision the kinds and a few labels"""
import sys, io, contextlib, collections, time
sys.path.insert(0, '~/wt/library')
from src.ai.core import bench
from src.ai.core.seeds import seed_for
g=sys.argv[1]; R=bench.load(g); P=R.pairings()
PORT=None
import importlib
seen=collections.defaultdict(list); ks=collections.Counter()
class W:
    def __init__(s,b): s.b=b
    def __getattr__(s,n): return getattr(s.b,n)
    def decide(s,game,d,port):
        L=port.legal(game,d); a=s.b.decide(game,d,port)
        for x in L:
            k=(d.kind,x.kind,x.disabled_reason is None); ks[k]+=1
            if len(seen[k])<4 and x.label not in [y[0] for y in seen[k]]: seen[k].append((x.label,x.source,x.id,x.placement))
        ks['CHOSEN',a.kind]+=1
        return a
def mk(seed):
    m=R.BOTS['hard'](seed,'x')
    return lambda seat: W(m(seat) if not hasattr(m,'decide') else m)
class M:
    @contextlib.contextmanager
    def call(s,*a): yield
x,y=[p for p in P if p[0]!=p[1]][0]
print(g,[p for p in P][:3],len(P))
t=time.time(); m=R.build_match(5,x,y,mk(1),mk(2)); r=R.play(m,R.CAPS,M()); print(r, round(time.time()-t,1),'s')
for k in sorted(seen,key=str): print(k,ks[k],seen[k])
print({k:v for k,v in ks.items() if k[0]=='CHOSEN'})
