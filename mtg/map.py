import sys; sys.path.insert(0,'~/wt/mtg')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from tests.ai.mtg.test_bot import _plays
    from tests.table.mtg_table import lay
    from src.ai.mtg.bot import *
for lib in (["Forest"]*20,["Ouroboroid"]*20):
    g,me,_=lay({"hand":["Sentinel of the Nameless City"],"board":["Forest"]*4+["Badgermole Cub"],"library":lib},{"board":["Spider Manifestation"]})
    for _ in range(4):
        d=P.PORT.decision(g); acts=[a for a in P.PORT.legal(g,d) if not a.disabled_reason]
        if d.kind=="main" and any("Map" in a.label for a in acts): break
        P.PORT.apply(g,next((a for a in acts if "Sentinel" in a.label),acts[0]))
    b=Bot(me,"hard",random.Random(1)); w=b._world(g); eye=W.Eye.of(g,me); d=PORT_d=P.PORT.decision(w); print(d,[ (a.label) for a in P.priority_actions(w,me)])
    print([(a.label,s) for a,s in b._moves(w,eye)], b._value(w,eye))
    mo=Mold(w)
    for a,s in b._moves(w,eye):
        c=mo.cast(); r=P.PORT.apply(c,a); print(a.label,r.ok,P.PORT.decision(c), c.state.pending_choice and c.state.pending_choice.choice_type); c,e=b._settle(c,eye); print("   value",b._value(c,e))
print([ (g.state.objects[o].name,g.state.objects[o].state.tapped,g.state.objects[o].state.activated_abilities if hasattr(g.state.objects[o].state,'activated_abilities') else None) for o in g.state.zones["battlefield"].objects], g.stack.items)
