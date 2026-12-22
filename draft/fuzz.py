import sys,time,random,collections
sys.path.insert(0,'~/wt/draft')
from src.engine import draft_core as D
from src.cards.cube import CUBE,CARDS,BASIC
def deck(rng):
    a,b=rng.sample('WUBRG',2)
    pool=[n for n in CUBE if CARDS[n].colors<=frozenset((a,b))]
    inv={v:k for k,v in BASIC.items()}
    return rng.sample(pool,min(23,len(pool)))+[inv[a]]*9+[inv[b]]*8
def play(seed,check=False):
    rng=random.Random(seed)
    g=D.new_game((deck(rng),deck(rng)),seed); n=0
    while g.over is None:
        ms=D.moves(g)
        if not ms: raise RuntimeError('no moves '+g.ask.kind)
        m=rng.choice(ms) if g.ask.kind!='mulligan' else ('keep',)
        if check and rng.random()<.1:
            c=D.clone(g); D.apply(c,m)
        g.log=[] 
        D.apply(g,m); n+=1
        if n>3000: raise RuntimeError('long')
    return g,n
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]); t=time.time(); tot=0; turns=0; errs=collections.Counter()
    import traceback
    for s in range(a,b):
        try:
            g,n=play(s,True); tot+=n; turns+=g.turn
        except Exception as e:
            tb=traceback.extract_tb(e.__traceback__)[-1]
            k=f"{type(e).__name__}: {e} @ {tb.filename.split('/')[-1]}:{tb.lineno}"
            if k not in errs: print(s,k)
            errs[k]+=1
    dt=time.time()-t
    print(b-a,'games',round(dt,1),'s',tot,'moves',round(dt/max(1,tot)*1e6),'us/move',turns/(b-a),'turns', sum(errs.values()),'errors')
