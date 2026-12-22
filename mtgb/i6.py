from insp import *
from src.ai.mtg import bot as BB
g,m,d=upto(601,"azorius","green",16,"attack")
PORT.apply(g,m.bots[d.seat].decide(g,d,PORT)); d=PORT.decision(g)
PORT.apply(g,m.bots[d.seat].decide(g,d,PORT)); d=PORT.decision(g)
b=m.bots[d.seat]
ov=b._value
def v(w,e):
    x=ov(w,e); s=w.state; print("   value",round(x,1),"life",[p.life for p in s.players.values()],w.turn_manager.step.name,[ (s.objects[a.attacker_id].name,s.objects[a.attacker_id].zone.name) for a in w.combat_manager.combat_state.attackers], w.is_game_over(), 'stack',len(w.stack.items)); return x
b._value=v
print(b._moment(g), b.decide(g,d,PORT).label)
sn=C.snapshot_of(g,P._other(g,d.seat))
for u in sn.units: print(g.state.objects[u.id].name,u.power,u.toughness,u.keywords,u.can_attack,u.value,u.later)
acts=[a for a in PORT.legal(g,d) if a.kind=="cast"]
print([ [g.state.objects[t].name for t in a.targets] for a in b._aimed(g,acts)], BB._intent(g.state.objects[acts[0].source]))
