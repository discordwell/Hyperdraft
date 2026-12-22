import sys,time,random,collections
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'/tmp/draft')
from src.engine import draft_core as D
from src.ai.draft.bot import Player
from fuzz import deck
def play(lists,seed,levels,show=False):
    g=D.new_game(lists,seed); ps=[Player(s,levels[s],random.Random(seed*2+s)) for s in (0,1)]
    t=[0,0]; n=0; worst=0
    while g.over is None:
        s=g.ask.seat; a=time.process_time(); 
        m=ps[s].move(g); d=time.process_time()-a; t[s]+=d; worst=max(worst,d)
        if show:
            nm=lambda x: g.obj[x].card.name if x in g.obj else x
            print(g.turn,'AB'[s],g.ask.kind,g.ask.window, tuple(nm(x) if isinstance(x,str) else [nm(y) if isinstance(y,str) else y for y in x] if isinstance(x,tuple) else x for x in m), g.life)
        g.log=[]; D.apply(g,m); n+=1
        if g.turn>80: break
    return g,t,n,worst
if __name__=='__main__':
    seed=int(sys.argv[1]); rng=random.Random(seed)
    g,t,n,w=play((deck(rng),deck(rng)),seed,sys.argv[2:4],True)
    print(g.over,g.cause,g.turn,'turns',n,'decisions',[round(x,1) for x in t],'s, worst',round(w,2))
