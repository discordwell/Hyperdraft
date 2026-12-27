import random,time,collections,statistics
from src.engine import cat_house as E
from src.cards.cats.house import DECKS
from src.ai.cat_house.bets import bet
from src.ai.cat_house import bot
rng=random.Random(5); names=list(DECKS)
T=[]; w=collections.Counter(); shown=0
for g in range(12):
    a,b=rng.sample(names,2)
    h=E.deal(((DECKS[a].head,DECKS[a].cats),(DECKS[b].head,DECKS[b].cats)),g)
    while h.phase!=E.OVER:
        me=E.to_move(h)
        if h.phase==E.LEAD:
            t=time.perf_counter()
            for c in h.hand[me]:
                for p in range(3):
                    x=bet(h,me,c,p)
                    for k,who in (("won","you"),("lost","foe")):
                        if x[k]:
                            lo,hi=x[k][who]["better" if p==0 else "points"]; w[(k,p,hi-lo)]+=1
                    if shown<14 and rng.random()<.05:
                        shown+=1; print(b if me==0 else a,h.round,h.cats[c].key,E.PLACES[p],x)
            T.append(time.perf_counter()-t)
        ms=E.legal(h); E.play(h, ms[0] if len(ms)==1 else bot.one_trick_ahead(h,me,rng,2))
print(statistics.mean(T)*1e3,max(T)*1e3)
for k in ("won","lost"):
    for p in range(3):
        tot=sum(v for (a,b,_),v in w.items() if a==k and b==p); print(k,E.PLACES[p],[(d,round(v/tot,2)) for (a,b,d),v in sorted(w.items()) if a==k and b==p])
