"""Does a change to how a seat drafts and builds win more? draftvar.py VARIANT a:b level procs. Seats of one kind draft with VARIANT, the others as it is."""
import sys,json,math,collections; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft import drafter as F
from src.engine import draft_run as R
from src.cards.cube import CUBE,colour_of
bond0=F.Tags.bond
def setup(on):
    v=sys.argv[1]; F.SPELLS=23; F.Tags.bond=bond0
    if not on: return
    if v.startswith('spells'): F.SPELLS=int(v[6:])
    elif v.startswith('bond'):
        k=float(v[4:]); F.Tags.bond=lambda s,n: k*bond0(s,n)
def one(seed):
    f=seed%2; kind=[(k+f)%2==0 for k in range(4)]
    seats=[F.Drafter(f"{seed} {k}",(float(sys.argv[1][5:]) if sys.argv[1].startswith('taste') and kind[k] else .35)) for k in range(4)]
    for k,s in enumerate(seats):
        def ch(*a,s=s,k=k,old=s.choose): setup(kind[k]); return old(*a)
        s.choose=ch
    t=R.Pod(R.deal_packs(seed,CUBE,colour_of,R.SIZE),seats[1:],R.TAKE)
    while not t.done:
        got=seats[0].choose(t.pack,R.TAKE,t.part,t.number); t.pick(got)
        for x in got: seats[0].take(x)
    D=[]
    for k,s in enumerate(seats): setup(kind[k]); D.append(F.best_deck(s.pool))
    out=[]
    for i in range(4):
        for j in range(4):
            if kind[i] and not kind[j]:
                for c in (0,1):
                    ls=(F.whole(*D[i][:2]),F.whole(*D[j][:2])); m=P.match(ls if c==0 else ls[::-1],seed*100+i*10+j,(sys.argv[3],)*2)
                    out.append(int(m['won']==c))
    return out
if __name__=='__main__':
    a,b=map(int,sys.argv[2].split(':')); w=n=0
    with Pool(int(sys.argv[4])) as p:
        for r in p.imap_unordered(one,range(a,b)):
            w+=sum(r); n+=len(r)
    print(sys.argv[1],'against as it is',round(100*w/n,1),'+-',round(100/math.sqrt(n),1),n,flush=True)
