import json,sys,random
sys.path.insert(0,'~/wt/evening')
from src.table.store import _setup
from src.table.match import Match
from src.ai.mtg.bot import Bot,_hand
from src.ai.mtg import port as P
rec=json.load(open(sys.argv[1])); s=_setup(rec); log=rec['log']
seat=None; levels=sys.argv[2].split(','); 
for n in range(len(log)):
    m=Match.replay('x'*16,s,log[:n]); g=m.game; bot=list(g.state.players)[1-s.you]
    if m.mover!=bot: continue
    d=P.PORT.decision(g)
    if d is None or d.seat!=bot: continue
    leg=[a for a in P.PORT.legal(g,d) if a.kind=='cast' and not a.disabled_reason]
    if not leg: continue
    out={}
    for lv in levels:
        r=[]
        for k in range(3):
            b=Bot(bot,lv,random.Random(k)); a=b.decide(g,d,P.PORT); r.append(a.id)
        out[lv]=r
    nm=lambda i:g.state.objects[i].name if i in g.state.objects else i
    print(n,'T',g.turn_manager.turn_number,g.turn_manager.phase.name,d.kind,'did',log[n],'could',sorted({(nm(a.source),tuple(nm(t) for t in (a.targets or ()))) for a in leg},key=str)[:9],out)
