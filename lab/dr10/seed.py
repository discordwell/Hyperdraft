import sys; sys.path[:0]=['~/wt/mend2-draft','~/wt/mend2-draft/scripts/table','~/wt/mend2-draft/scripts/cube']
import foretold as F
from src.engine import draft_core as D
seed=int(sys.argv[1]); bot=sys.argv[2] if len(sys.argv)>2 else 'quick'
for s,(you,foe,dead,over) in F.draft(seed,bot):
    w=s.against(you,foe,dead,over)
    if not w: continue
    g=s.stood
    print(s.view,s.seat,w,g.life,'turn',g.turn,g.step,'active',g.active)
    for side in (0,1): print(side,[(g.obj[i].card.name,i,*( (D.seen(g,i).p,D.seen(g,i).t,sorted(D.seen(g,i).kw)) if D.is_creature(g.obj[i]) else ())) for i in g.bf if g.obj[i].ctl==side and not g.obj[i].card.land])
    print([ {k:v for k,v in l.items()} for l in s.fight['lanes']]); print(s.fight['result']); print([s.names[i] for i in dead])
    print(s.after.log if hasattr(s,'after') else '')
