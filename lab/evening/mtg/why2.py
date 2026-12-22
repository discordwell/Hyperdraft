import json,sys,random
sys.path.insert(0,'~/wt/evening')
from dataclasses import replace
from src.table.store import _setup
from src.table.match import Match
from src.ai.mtg import bot as B, port as P, worth as W
rec=json.load(open('rec/m1.json')); s=_setup(rec); log=rec['log']
R=B.TIERS['regular']; V={'reg':R,'far':replace(R,far=True),'aims3':replace(R,aims=3),'nodes70':replace(R,nodes=70,width=3,depth=7,aims=3,picks=14)}
for n in (21,51,55,85):
    m=Match.replay('x'*16,s,log[:n]); g=m.game; bot=list(g.state.players)[1-s.you]
    d=P.PORT.decision(g)
    if d is None or d.seat!=bot: print(n,'not bot'); continue
    print(n,'T',g.turn_manager.turn_number,g.turn_manager.phase.name,d.kind,log[n])
    for k,t in V.items():
        b=B.Bot(bot,'regular',random.Random(1)); b.tier=t
        print('  ',k,b.decide(g,d,P.PORT).id)
        if d.kind=='main':
            b=B.Bot(bot,'regular',random.Random(1)); b.tier=t; b.nodes=t.nodes; tried=[]
            with W.sight(t.far):
                w=b._world(g); eye=W.Eye.of(g,bot); print('     root',round(b._value(w,eye),2)); b.spent=0; b._search(w,eye,tried)
            for x in sorted(tried,key=lambda x:-x.value)[:4]: print('     ',round(x.value,2),[g.state.objects[a.source].name+'>'+','.join(g.state.objects[t].name for t in (a.targets or ())) for _,a in x.line])
