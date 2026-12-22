from insp import *
from src.ai.mtg import bot as BB, worth as W
g,m,d=upto(613,"izzet","green",17,"main")
b=m.bots[d.seat]
print(d.kind,[a.label for a in PORT.legal(g,d)])
ov=b._value
def v(w,e):
    x=ov(w,e); s=w.state; print("   value",round(x,2),"life",[p.life for p in s.players.values()],"hand",len(s.zones["hand_"+d.seat].objects),"up",[o.name for o in s.objects.values() if o.zone.name=="BATTLEFIELD" and o.controller==d.seat and "LAND" not in str(o.characteristics.types)]); return x
b._value=v
with W.sight(True): pass
print(b.decide(g,d,PORT).label)
print('---- after')
import copy
from src.ai.core.fork import fork_for_seat
PORT.apply(g,[a for a in PORT.legal(g,d) if 'Tersa' in a.label][0])
for _ in range(8):
    d2=PORT.decision(g)
    me=g.state.players[d.seat]
    print(d2.kind, d2.seat==d.seat, [a.label for a in PORT.legal(g,d2)][:8], 'hand',[g.state.objects[i].name for i in g.state.zones['hand_'+d.seat].objects],[o.name for o in g.state.objects.values() if o.zone.name=="BATTLEFIELD" and o.controller==d.seat and "LAND" not in str(o.characteristics.types)])
    if d2.seat!=d.seat: break
    a=m.bots[d.seat].decide(g,d2,PORT); print('  =>',a.label); 
    if a.kind=='pass': break
    PORT.apply(g,a)
