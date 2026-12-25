import random,sys
sys.path.insert(0,"~/wt/clean-house-read")
from src.engine import cat_house as E
from src.table.games.cats import GAME
from src.ai.cat_house.port import covered
from tests.table.cats_house import any_match
import time
t0=time.time(); n=c=bad=0
for seed in range(8):
    h,rng=any_match(seed, pool=seed%2==0),random.Random(seed)
    while h.phase!=E.OVER:
        for me,seat in enumerate(("p1","p2")):
            other=h.copy(); E.redeal(other,me,rng)
            a,b=GAME.board(h,seat),GAME.board(other,seat)
            n+=1; c+=covered(h,me)
            if a!=b:
                bad+=1
                print(seed,h.round,h.phase,seat,covered(h,me),[(k) for k in a if a[k]!=b[k]][:5]); 
                k=[k for k in a if a[k]!=b[k]][0]; print(str(a[k])[:300]); print(str(b[k])[:300])
                if bad>4: raise SystemExit
        E.play(h,rng.choice(E.legal(h)))
print(n,c,time.time()-t0)
