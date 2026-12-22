from insp import *
g,m,d=upto(601,"azorius","green",16,"attack")
me=P._other(g,d.seat)
for o in g.state.zones["battlefield"].objects:
    x=g.state.objects[o]
    if x.controller==me: print(x.name,"tapped" if x.state.tapped else "up")
PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
d=PORT.decision(g); print(d)
if d:
    for a in PORT.legal(g,d): print(a.label,a.disabled_reason)
    b=m.bots[d.seat]; print(b.decide(g,d,PORT).label)
while d:
    a=m.bots[d.seat].decide(g,d,PORT); print("-->",d.seat==me and "A" or "B",d.kind,g.turn_manager.step.name,a.label[:60],[x.label[:50] for x in PORT.legal(g,d)][:8]); PORT.apply(g,a); d=PORT.decision(g)
