import sys; sys.path.insert(0,'~/wt/mtg')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import lay
    from src.ai.mtg.bot import *
def show(you,foe,deck=None,want="main",**k):
    g,me,_=lay(you,foe,**k); b=Bot(me,"hard",random.Random(1),deck=deck)
    for _ in range(12):
        d=P.PORT.decision(g)
        if d is None or d.seat!=me or d.kind==want: break
        P.PORT.apply(g,b.decide(g,d,P.PORT))
    w=b._world(g); eye=W.Eye.of(g,me); print("root",round(W.value(w,eye),2)); mo=Mold(w)
    if want=="main":
        for a,s in b._moves(w,eye):
            c=mo.cast(); P.PORT.apply(c,a); c,e=b._settle(c,eye); print("  ",a.label[:80],round(W.value(c,e),2))
    else:
        for o in b._selections(g,g.state.pending_choice,eye,14):
            c=mo.cast(); P.PORT.apply(c,o); c,e=b._settle(c,eye); print("  ",o.id,round(W.value(c,e),2),{x.name:W.colours_of(x,True) for x in c.state.objects.values() if x.zone==ZoneType.BATTLEFIELD})
lib=["Doomsday Excruciator","Stock Up","Quantum Riddler","Swamp"]*5
show({"board":["Swamp"],"hand":["Duress","Shoot the Sheriff","Winternight Stories"],"library":lib},{"board":["Forest"],"hand":["Nature's Rhythm","Llanowar Elves","Forest","Negate"],"library":["Forest","Negate"]*9})
g,me,_=lay({"board":["Swamp"]*2,"hand":["Multiversal Passage","Stock Up","Winternight Stories","Duress"],"library":lib},{"board":["Forest"]}); b=Bot(me,"hard",random.Random(1))
P.PORT.apply(g,next(a for a in P.PORT.legal(g,P.PORT.decision(g)) if a.kind=="land"))
c=g.state.pending_choice; print(c.choice_type,c.options); w=b._world(g); eye=W.Eye.of(g,me); mo=Mold(w)
print(eye.colours)
for o in b._selections(g,c,eye,14):
    ch=mo.cast(); P.PORT.apply(ch,o); ch,e=b._settle(ch,eye); print("  ",o.id,round(W.value(ch,e),2),[W.colours_of(x,True) for x in ch.state.objects.values() if x.zone==ZoneType.BATTLEFIELD and "Pass" in x.name])
