import sys
sys.argv=['x']; sys.path.insert(0,'~/lab/sure-mtg')
from judge import *
from src.ai.mtg import win
m=next(m for f in "012" for l in open("/tmp/sure-mtg/g1/"+f) for m in [json.loads(l)] if m["k"]==73); s,i=next((s,i) for t,s,i in m["turns"] if t==17); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g)
    a=next(a for a in win._steps(world,eye) if "Triumph" in a.label and "Riddler" in a.label)
    x=Mold(world).cast(); print(PORT.apply(x,a)); P.let_it_happen(x); ch=x.state.pending_choice
    print(ch.choice_type,ch.options,ch.min_choices,ch.max_choices,PORT.decision(x),win.short(x,seat)[0])
    for o,e in win._answers(x,ch,eye,lambda w,c,e:b._selections(w,c,e,14)):
        y=Mold(x).cast(); print(o.id,PORT.apply(y,o).ok); P.let_it_happen(y); print(y.state.pending_choice and (y.state.pending_choice.choice_type,y.state.pending_choice.options),win.short(y,seat)[0],[z.name for z in y.state.objects.values() if z.zone==ZoneType.BATTLEFIELD and "Riddler" in z.name], y.turn_manager.phase, PORT.decision(y), y.state.players[seat].life)
