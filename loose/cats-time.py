import random,time,sys
sys.path.insert(0,'.')
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
from src.table.games.cats import _bets
names=list(DECKS.values()); worst=[]
for seed in range(40):
    rng=random.Random(seed); a,b=rng.sample(names,2)
    h=E.deal(((a.head,a.cats),(b.head,b.cats)),seed)
    while h.phase!=E.OVER:
        for me in (0,1):
            t=time.perf_counter(); _bets(h,me); worst.append((time.perf_counter()-t)*1000)
        E.play(h,rng.choice(E.legal(h)))
worst.sort(); print('ms: median %.1f p95 %.1f worst %.1f'%(worst[len(worst)//2],worst[int(len(worst)*.95)],worst[-1]))
