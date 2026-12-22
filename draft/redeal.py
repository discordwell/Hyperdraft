import sys,random,collections
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'/tmp/draft')
from src.engine import draft_core as D
from fuzz import deck
bad=collections.Counter(); n=0
for seed in range(int(sys.argv[1]),int(sys.argv[2])):
    rng=random.Random(seed); g=D.new_game((deck(rng),deck(rng)),seed)
    while g.over is None:
        a=g.ask
        if a.resume is not None:
            n+=1
            c=D.clone(g); 
            try: D.redeal(c,a.seat,random.Random(3))
            except Exception as e: bad[type(e).__name__+str(e)[:40]+' '+(g.obj[a.source].card.name if a.source in g.obj else str(a.source))]+=1
            else:
                if c.ask is None or c.ask.options!=a.options or c.ask.seat!=a.seat: bad[(g.obj[a.source].card.name if a.source in g.obj else '?', a.prompt)]+=1
        ms=D.moves(g); g.log=[]; D.apply(g, rng.choice(ms) if a.kind!='mulligan' else ('keep',))
        if g.turn>60: break
print(n,bad)
