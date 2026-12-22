"""is Judge.odds the same as weighing features()? and looks a second with it"""
import sys,random,time; sys.path.insert(0,'.')
from src.ai.cat_house.judge import features, Judge
from src.ai.cat_house import bot as B
from src.engine import cat_house as E
from src.cards.cats.house import DECKS
rng=random.Random(4); decks=[(d.head,d.cats) for d in DECKS.values()]; far=0; n=0; t=[0,0]; k=[0,0]
for m in range(300):
    h=E.deal((rng.choice(decks),rng.choice(decks)),m); names={}
    W=__import__('collections').defaultdict(float); r2=random.Random(m)
    class R(dict):
        def get(s,k,d=0.0): return s.setdefault(k,r2.uniform(-1,1))
    w=R(); j=Judge(h,w)
    while h.phase!=E.OVER:
        if h.phase==E.LEAD:
            z=sum(w.get(a)*x for a,x in features(h).items()); far=max(far,abs(z-j.odds(h))); n+=1
            if m<4:
                for q in (0,1):
                    t0=time.process_time(); B.search(h,h.leader,300,rng,None,j if q else None); t[q]+=time.process_time()-t0; k[q]+=300
        E.play(h,rng.choice(E.legal(h)))
print(n,'positions, furthest apart',far,'; looks a second: to the end %.0f, with the judge %.0f'%(k[0]/t[0],k[1]/t[1]))
