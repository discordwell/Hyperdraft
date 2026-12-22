"""ablations of the quick player: a rule of thumb in place of one decision. abl.py N name..."""
import sys; sys.path.insert(0,'/tmp/kin')
from qk import *
base_feed,base_grow,base_step,base_charm=Q._feed,Q._grow,Q._step,Q._charm
class Hide:
    """a side with something left out while one rule of thumb is asked"""
def front(st,who,side,rng):
    if side.front is None: return base_feed(st,who,side,rng)
    b=side.bench; side.bench=[]
    try: return base_feed(st,who,side,rng)
    finally: side.bench=b
def noghost(st,who,side,rng):
    g=side.ghosts; side.ghosts=[]
    try: return base_feed(st,who,side,rng)
    finally: side.ghosts=g
def ghostfirst(st,who,side,rng):
    if not side.ghosts: return base_feed(st,who,side,rng)
    h=side.hand; side.hand=[]
    try: return base_feed(st,who,side,rng)
    finally: side.hand=h
def path(st,who,side,rng):
    for b in side.beings():
        fs=C.forms(st,b)
        if fs and not C.why_not_grow(st,b,fs[0]): return Move('grow',b.id,form=fs[0].id)
def novast(st,who,side,rng):
    for b in side.beings():
        for f in C.forms(st,b):
            if f.size<3 and not C.why_not_grow(st,b,f): return Move('grow',b.id,form=f.id)
none=lambda *a: None
from src.engine.kindling_core import Move
def anyfeed(st,who,side,rng):
    m=base_feed(st,who,side,rng)
    if m is None: return None
    pool=[h[0] for h in side.hand]+[g[0] for g in side.ghosts]
    return Move('feed',rng.choice(pool),m.targets)
def anyone(st,who,side,rng):
    m=base_feed(st,who,side,rng)
    return m and Move('feed',m.source,(rng.choice(side.beings()).id,))
P_={'front':dict(_feed=front),'noghost':dict(_feed=noghost),'ghostfirst':dict(_feed=ghostfirst),'path':dict(_grow=path),'novast':dict(_grow=novast),
'nogrow':dict(_grow=none),'nostep':dict(_step=none),'nocharm':dict(_charm=none),'anyfeed':dict(_feed=anyfeed),'anyone':dict(_feed=anyone),'nofeed':dict(_feed=none)}
def policy(name):
    fs={'_feed':base_feed,'_grow':base_grow,'_step':base_step,'_charm':base_charm,**P_[name]}
    def pick(st,rng):
        for k,v in fs.items(): setattr(Q,k,v)
        try: return Q.pick(st,rng)
        finally: Q._feed,Q._grow,Q._step,Q._charm=base_feed,base_grow,base_step,base_charm
    return pick
def duel(p,n):
    ds=list(DECKS); w=0; t=0
    for i in range(n):
        x,y=ds[i//2%6],ds[i//12%6]; st,_=match(x,y,i//2,p if i%2==0 else None,p if i%2 else None)
        if st.winner is not None: w+=(st.winner==i%2); t+=1
    return w/t
if __name__=='__main__':
    n=int(sys.argv[1])
    for name in sys.argv[2:] or P_: print(f'{name:11} wins {duel(policy(name),n):.3f}',flush=True)
