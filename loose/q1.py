import sys,time,random
sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C=sorted(decks.CLASSES)
def match(a,b,seed,la,lb):
    """la/lb: 'quick' or level"""
    g=new_game((decks.deck(a),decks.deck(b)),seed)
    lv=(la,lb); bots=[None if l=='quick' else B.Bot(i,l,random.Random(seed*7+i)) for i,l in enumerate(lv)]
    while not g.over and g.turn<100:
        i=g.seat
        if bots[i] is None:
            # quick plays its whole own turn
            g=quickturn(g)
        else: g.do(bots[i].move(g))
    return g.winner,g.turn
def quickturn(g):
    me=g.seat; t=g.turn
    if g.phase=='mulligan':
        for id in B.toss(g,me): g.do(Move('toss',id))
        g.do(Move('done')); return g
    return B.quick(g,t+1) if g.active==me else B.quick(g,t+1)
if __name__=='__main__':
    n=int(sys.argv[1]); la,lb=sys.argv[2:4]
    w=0;T=0;t=time.process_time()
    rng=random.Random(5)
    for k in range(n):
        a,b=rng.sample(C,2)
        for sw in (0,1):
            x=match(a,b,k,la,lb) if not sw else match(a,b,k,lb,la)
            w+= x[0]==sw; T+=x[1]
    print(la,'v',lb,w,'/',2*n,round(100*w/2/n,1),'turns',T/2/n,'ms/match',round((time.process_time()-t)/2/n*1000,1))
