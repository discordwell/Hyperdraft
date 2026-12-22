import random,sys,math,time
sys.path.insert(0,'.')
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
from src.ai.cat_house import bot
import inspect
names=list(DECKS.values()); rows=[]
t0=time.time(); seed=0
while time.time()-t0<25:
    seed+=1; rng=random.Random(seed); a,b=rng.sample(names,2)
    h=E.deal(((a.head,a.cats),(b.head,b.cats)),seed); tr=[]; r=1
    # play one trick at a time with the greedy player
    while h.phase!=E.OVER:
        if h.phase==E.LEAD and h.round!=r:
            tr.append(E.score(h,0)-E.score(h,1)); r=h.round
        E.play(h, bot.one_trick_ahead(h,E.to_move(h),rng,1))
    end=E.score(h,0)-E.score(h,1); rows.append((tr,end))
print(len(rows), hasattr(bot,'quick'), [n for n in dir(bot) if not n.startswith('_')])
for left in range(1,10):
    d=[(tr[9-left], end) for tr,end in rows if len(tr)==9]
    diff=[e-m for m,e in d]; sd=math.sqrt(sum(x*x for x in diff)/len(diff))
    print(left,'sd %.1f per sqrt round %.2f'%(sd,sd/math.sqrt(left)))

for left in range(1,10):
    n=won=no=tot=0
    for tr,end in rows:
        if len(tr)<9: continue
        m=tr[9-left]; tot+=1
        if abs(m)>9+left: n+=1; won+= m*end<=0
    print(left,'closed in %.0f%% of matches, turned after all %.1f%%'%(100*n/tot,100*won/max(1,n)))
