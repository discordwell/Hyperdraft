import sys,random; sys.path.insert(0,'~/wt/depths')
import tests.table.test_depths as T
from src.ai.depths.port import DepthsGame
def d(a,b,p=''):
    if isinstance(a,dict):
        for k in a: d(a[k],b.get(k),p+'/'+str(k))
    elif a!=b: print(p,a,b)
for seed in range(16):
    done=False
    for game,_ in T._walk(seed,60):
        for side,seat in enumerate(("p1","p2")):
            o=DepthsGame(game.sea.copy()); T.redeal(o.sea,side,random.Random(seed))
            if T.board(o,seat)!=T.board(game,seat): print(seed,seat); d(T.board(game,seat),T.board(o,seat)); done=True; break
        if done: break
