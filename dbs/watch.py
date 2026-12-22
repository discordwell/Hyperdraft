import sys,random
sys.path.insert(0,'~/wt/draft-balance')
from src.engine import draft_core as D
from src.ai.draft.player import Player
from src.ai.draft.words import Words
from src.cards.cube.decks import listed
def show(g,s):
    vw=D.view(g); out=[]
    for i in g.bf:
        o=g.obj[i]
        if o.ctl==s and not o.card.land: out.append(o.card.name+(f" {vw[i].p}/{vw[i].t}" if i in vw else '')+('*' if o.tapped else ''))
    return f"{'AB'[s]} {g.life[s]} lands {sum(1 for i in g.bf if g.obj[i].ctl==s and g.obj[i].card.land)} | {', '.join(out)} | hand {', '.join(g.obj[i].card.name for i in g.hand[s])}"
from src.ai.draft.bot import LEVELS
def L(t):
    n,_,r=t.partition(':'); return LEVELS[n]|{k:float(v) if '.' in v else int(v) for k,v in (p.split('=') for p in r.split(',') if p)}
a,b,seed,la,lb=sys.argv[1:6]; la,lb=L(la),L(lb)
g=D.new_game((listed(a),listed(b)),int(seed)); ps=[Player(s,(la,lb)[s],random.Random(int(seed)*2+s)) for s in (0,1)]; turn=0
while g.over is None and g.turn<60:
    if g.turn!=turn and g.ask.kind=='main': turn=g.turn; print(f"--- {turn}",'AB'[g.active]); print('  ',show(g,0)); print('  ',show(g,1))
    m=ps[g.ask.seat].move(g); w=Words(g,g.ask.seat).move(m)
    if not (m==D.PASS and g.ask.kind in('main',)): print('     ','AB'[g.ask.seat],w)
    g.log=[]; D.apply(g,m)
print('won','AB'[g.over],g.cause,g.life)
