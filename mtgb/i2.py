from insp import *
a,b=pick("izzet"),pick("mono_red"); m=R.build_match(402,a,b,R.BOTS["hard"](402,a),R.BOTS["regular"](409,b)); g=m.game
if hasattr(g.state,"options"): g.state.options.auto_resolve_triggers=False
PORT.start(g); me=list(m.bots)[0]; last=None
while (d:=PORT.decision(g)) is not None and g.state.turn_number<12:
    act=m.bots[d.seat].decide(g,d,PORT); PORT.apply(g,act)
    now=[(i[:4],o.zone.name,o.state.is_token) for i,o in g.state.objects.items() if o.name.startswith("Quantum") and o.owner==me and o.zone.name!="LIBRARY"]
    if now!=last: print(g.state.turn_number,g.turn_manager.step.name,d.kind,act.label,now,[g.state.objects[i].name for i in g.state.zones["hand_"+me].objects], len(g.state.zones["library_"+me].objects)); last=now
