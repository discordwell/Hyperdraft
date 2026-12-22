"""looks a second of Cats' search, over the decisions of two matches"""
import sys,random,time; sys.path.insert(0,'.')
from src.ai.cats import registry as R
from src.ai.cat_house import bot as B
from src.engine import cat_house as E
import src.engine.cat_house
print(src.engine.cat_house.__file__[-14:], B.__file__[-14:])
t=0; n=0; rng=random.Random(3)
for s in range(2):
    a,b=R.pairings()[7*s+1]; h=R.build_match(s,a,b,R.BOTS['regular'](1,a),R.BOTS['regular'](2,b)).game
    while h.phase!=E.OVER:
        ms=E.legal(h)
        if len(ms)>1:
            t0=time.process_time(); B.search(h,E.to_move(h),400,rng); t+=time.process_time()-t0; n+=400
        E.play(h,rng.choice(ms))
print(round(n/t),'looks a second')
