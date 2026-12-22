import sys; sys.path.insert(0,'~/wt/mtg')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import lay
    from src.ai.mtg.bot import *
def run(you,foe,stop=30,**k):
    g,me,_=lay(you,foe,**k); b=Bot(me,"hard",random.Random(1))
    for _ in range(stop):
        d=P.PORT.decision(g)
        if d is None or d.seat!=me: break
        a=b.decide(g,d,P.PORT); c=g.state.pending_choice
        print("  ",g.turn_manager.phase.name if g.turn_manager.phase else None,d.kind,c and c.prompt[:60],"=>",a.label[:90], "| plan",[(s is None,x.id) for s,x in b.plan][:3])
        P.PORT.apply(g,a)
    return g,b
print("greenshell"); run({"board":["Forest"]*5,"hand":["Fecund Greenshell"],"library":["Forest"]*20},{"board":["Spider Manifestation"]})
print("lantern"); run({"board":["Plains"]*3,"hand":["Soul-Guide Lantern"],"graveyard":["Three Steps Ahead"]},{"graveyard":["Sazh's Chocobo","Forest"]})
print("debug")
g,me,_=lay({"board":["Plains"]*3,"hand":["Soul-Guide Lantern"],"graveyard":["Three Steps Ahead"]},{"graveyard":["Sazh's Chocobo","Forest"]}); b=Bot(me,"hard",random.Random(1))
for _ in range(9):
    d=P.PORT.decision(g)
    if d.kind=="target": break
    P.PORT.apply(g,b.decide(g,d,P.PORT))
c=g.state.pending_choice; print(c.choice_type,c.options); eye=W.Eye.of(g,me)
for o in c.options:
    i=P.option_id(o); print(g.state.objects[i].name,b._wish(g,c,i,eye))
b.spent=0
w=b._world(g); mo=Mold(w)
for o in b._selections(g,c,eye,14):
    ch=mo.cast(); r=P.PORT.apply(ch,o); ch,e=b._settle(ch,eye); print(o.id,W.value(ch,e))
