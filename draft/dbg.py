import sys,random
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'/tmp/draft')
from src.engine import draft_core as D
from src.ai.draft import bot as B
from src.ai.draft.value import *
from fuzz import deck
def run(seed, stop, level='hard'):
    rng=random.Random(seed); g=D.new_game((deck(rng),deck(rng)),seed)
    ps=[B.Player(s,level,random.Random(seed*2+s)) for s in (0,1)]
    while g.over is None:
        s=g.ask.seat; before=D.clone(g); m=ps[s].move(g)
        if stop(g,m): return before,m,ps[s]
        g.log=[]; D.apply(g,m)
def why(g,moves=None):
    m=B.Mind(g,g.ask.seat,B.LEVELS['hard'],random.Random(5))
    nm=lambda x: g.obj[x].card.name if isinstance(x,str) and x in g.obj else tuple(map(nm,x)) if isinstance(x,tuple) else x
    for mv in moves or m.worth_trying(m.root):
        h=m.roll(m.after(m.root,mv),True); h2=m.roll(D.clone(h),False)
        print(nm(mv), 'score',round(m.outcome(h),2),'value',round(value(h2,m.seat,m.known),2),'leaf turn',h2.turn,h2.step,'life',h2.life,[ (h2.obj[i].card.name,h2.obj[i].tapped) for i in h2.bf if not h2.obj[i].card.land], [h2.obj[i].card.name for i in h2.hand[0]],[h2.obj[i].card.name for i in h2.hand[1]])
if __name__=='__main__':
    g,m,p=run(11,lambda g,m: m[0]=='act' and g.obj[m[1]].card.name=='Adanto Vanguard' and g.step=='main2')
    print(m); why(g)
