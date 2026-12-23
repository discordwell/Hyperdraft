import sys,os; sys.path.insert(0,os.getcwd())
from collections import Counter
from tests.table.test_hearthstone import *
import src.table.games.hearthstone as H
from src.table.games.hearthstone import _fire,_threat,THROWS
used=Counter(); total=Counter(); wrong=Counter()
old=H._surely
def watch(g,move,dealt):
    n=g.clone(); n.do(move); r=old(g,move,dealt)
    c=next((c.key for c in g.sides[g.active].hand if c.id==move.src),'pick')
    if dealt(n)>0:
        total[c]+=1
        if n.rng!=g.rng and r is not None:
            used[c]+=1
            vals=set()
            for t in THROWS:
                k=g.clone(); k.rng=t; k.do(move); vals.add(dealt(k))
            if len(vals)>1: wrong[c]+=1
    return r
H._surely=watch
rng=random.Random(5)
keys=[k for k,d in CARDS.items() if getattr(d,'kind',None) is not None]
pool={c:[] for c in CLASSES}
for seed in range(160):
    a,b=rng.sample(list(CLASSES),2)
    game=deal(a,b,seed); g=game.core
    bots=[Bot(i,"regular",random.Random(seed*2+i)) for i in (0,1)]
    while not g.over:
        seat=g.ask.seat if g.ask is not None else g.active
        if g.phase!="mulligan" and g.ask is None: _fire(g,0); _fire(g,1)
        g.do(bots[seat].move(g))
print(sum(total.values()), 'dice used, thought sure:', used, 'not so:', wrong)
