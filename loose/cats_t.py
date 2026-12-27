import sys,time,random
sys.path.insert(0,'~/wt/cats')
from src.engine import cat_house as E
from src.cards.cats.house import DECKS,CATS
from src.ai.cat_house import bot as B
D=[(d.head,d.cats) for d in DECKS.values()]
h=E.deal((D[0],D[1]),1)
t=time.time();n=0
rng=random.Random(1)
for i in range(300):
    w=h.copy(); E.redeal(w,0,rng)
    while w.phase!=E.OVER:
        m=E.legal(w);E.play(w,rng.choice(m));n+=1
print('rollout us',1e6*(time.time()-t)/300,'per ply',1e6*(time.time()-t)/n)
t=time.time();r=B.search(h,0,600,rng);print('search 600',time.time()-t,sorted([(v[0],round(v[1]/v[0],2),h.cats[k>>2].name,E.PLACES[k&3]) for k,v in r.items()],reverse=True)[:5])
t=time.time();m=B.one_trick_ahead(h,0,rng);print('regular',time.time()-t,h.cats[m>>2].name,E.PLACES[m&3])
