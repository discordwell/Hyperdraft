import sys,random; sys.path.insert(0,'~/wt/pokemon')
from src.table.game import Setup; from src.table.match import Match, UNSURE
rng=random.Random(2)
n=0
for seed in range(60):
    m=Match('m',Setup('pokemon',('Miraidon','Gardevoir'),0,'regular',seed))
    for _ in range(100):
        if m.ended: break
        if m.bot_to_move: m.foe_step(); continue
        L=[a for a in m.legal() if not a.disabled_reason]
        for a in L:
            if a.kind=='attack' and 'Motivate' in a.label:
                p=m.preview(a.id); b=p['board']; n+=1
                print(seed,a.label,p['sure'],'you',b['you']['active'] if not isinstance(b['you'],dict) or 1 else 0, {k:(v if v==UNSURE else v.get('hp_left')) for k,v in b['cards'].items() if v==UNSURE or 'hp_left' in v}, 'foe',b['foe']['active'], b['ask'] if b['ask'] is None or b['ask']==UNSURE else b['ask']['words'])
        a=min(L,key=lambda m:(m.kind not in('bench','opening','opening_bench','energy','evolve'),m.kind=='end',rng.random())); m.act(a.id)
        if n>4: sys.exit()
