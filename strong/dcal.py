import sys,random,math,time; sys.path.insert(0,'.')
from src.ai.draft import registry as R, quick
from src.ai.draft.value import value
from src.engine import draft_core as D
from src.table.game import table_game
decks=[d.id for d in table_game("draft").decks()]; rng=random.Random(8); rows=[]
t=time.time(); n=0
while time.time()-t<float(sys.argv[1]):
    d=rng.choice(decks); g=D.new_game((R.deck_list(d),R.deck_list(d)),rng.getrandbits(30)); g.log=None; n+=1; at=[]; last=-1
    while g.over is None and g.turn<60:
        if g.turn!=last and g.ask.kind=='main': last=g.turn; at.append((g.turn,g.active,value(g,0,quick.NOBODY)))
        D.apply(g,quick.move(g,rng))
    if g.over in(0,1): rows+=[(tt,a,v,g.over==0) for tt,a,v in at]
print(n,'matches',len(rows))
def loss(k,b,rs): 
    s=0
    for tt,a,v,w in rs:
        z=max(-30,min(30,k*v+(b if a==0 else -b))); p=1/(1+math.exp(-z)); s-=math.log(p if w else 1-p)
    return s/len(rs)
for lo,hi in ((1,6),(7,12),(13,60)):
    rs=[r for r in rows if lo<=r[0]<=hi]; best=min(((loss(k/100,b/10,rs),k/100,b/10) for k in (2,4,6,8,10,12,14,17,20,25,30) for b in (0,2,4,6,8,10,14)))
    acc=sum((r[2]>0)==r[3] for r in rs)/len(rs); print('turns',lo,hi,len(rs),'nll %.3f tilt %.2f tempo %.1f'%best,'at .25: %.3f'%loss(.25,0,rs),'right %.2f'%acc)
