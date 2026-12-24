import sys, os, random, itertools
sys.path.insert(0, os.getcwd())
from src.table.game import Setup, table_game
from src.table.match import Match
g=table_game('scp'); decks=[d.id for d in g.decks()]; print([(d, g.seat_for(d)) for d in decks])
t=[d for d in decks if g.seat_for(d)==1]; q=[d for d in decks if g.seat_for(d)==0]
rng=random.Random(4)
for seed in range(3):
    m=Match("%016x"%seed, Setup("scp",(q[0],t[0]),None,'regular',seed,guest=0)); n=0
    while m.now.mover is not None and n<rng.randint(150,400):
        n+=1
        if m.now.mover==m.you: m.act(rng.choice([x for x in m.now.moves if not x.disabled_reason]).id)
        else:
            port=m.rules.port; d=port.decision(m.game); pick=rng.choice([x for x in port.legal(m.game,d) if not x.disabled_reason]); m.bots[m.now.mover].decide=lambda game,d,port,pick=pick: next(a for a in port.legal(game,d) if a.id==pick.id); m.foe_step()
    if m.now.mover is not None: m.concede()
    b=m.steps[-1].board; print(m.you, {k:v for k,v in b.items() if k in('phase','you','active')and not isinstance(v,dict)}); print([ {x:c.get(x) for x in ('name','kind','known','side','hidden','open')} for c in b['cards'].values() if not c.get('name') or 'idden' in str(c) or c.get('known') is False or 'nknown' in str(c.get('name'))][:8])
