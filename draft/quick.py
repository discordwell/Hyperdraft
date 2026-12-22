import sys,time,random,math,json,collections
sys.path.insert(0,'.')
from src.ai.draft import quick as Q
from src.ai.draft.value import value
from src.ai.draft.registry import deck_list
from src.cards.cube.decks import DECKS
from src.engine import draft_core as D
rows=[];t0=time.process_time();turns=0;n=int(sys.argv[1]);cnt=0
ds=list(DECKS)
for s in range(n):
    r=random.Random(s); a,b=r.sample(ds,2)
    g=D.new_game((deck_list(a),deck_list(b)),s)
    pts=[];t=-1
    while g.over is None and g.turn<60:
        if g.ask.kind=='main' and g.turn!=t:
            t=g.turn; pts.append((t,value(g,0,frozenset()),g.active))
        D.apply(g,Q.move(g,r)); cnt+=1
    turns+=g.turn
    if g.over in(0,1): rows+=[(p,v,ac,1 if g.over==0 else 0) for p,v,ac in pts]
dt=time.process_time()-t0
print('match ms',1000*dt/n,'turns',turns/n,'moves',cnt/n)
# fit tilt
for k in (.08,.11,.14,.17,.2,.25,.3,.35,.4):
    for lo,hi in((5,9),(9,14),(14,40)):
        x=[(v,w) for p,v,ac,w in rows if lo<=p<hi]
        ll=-sum(math.log(max(1e-9,(1/(1+math.exp(-k*v)) if w else 1-1/(1+math.exp(-k*v))))) for v,w in x)/len(x)
        print(k,lo,round(ll,4),end=' | ')
    print()
