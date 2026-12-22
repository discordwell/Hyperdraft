from insp import *
g,m,d=upto(301,"izzet","golgari",20,"attack")
sn=W.grown(C.snapshot_of(g,d.seat),g.state,False)
N=lambda i:g.state.objects[i].name if i in g.state.objects else i[:4]
for u in sn.units: print(N(u.id),u.power,u.toughness,sorted(u.keywords),'att',u.can_attack,'blk',u.can_block,round(u.value,1),u.later,u.leaves,u.gift)
print(m.bots[d.seat].decide(g,d,PORT).label, m.bots[d.seat].coming)
PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
while (d:=PORT.decision(g)).kind!="block": PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
sn=C.snapshot_of(g,P._other(g,d.seat))
for u in sn.units: print(N(u.id),u.power,u.toughness,sorted(u.keywords),'att',u.can_attack,'blk',u.can_block,round(u.value,1),u.later,u.leaves,u.gift)
att=tuple((a.attacker_id,a.defending_player_id) for a in g.combat_manager.combat_state.attackers)
print(C.plan_blocks(sn,att,W.SCORE))
for b in sn.units:
    for a in sn.units:
        if b.seat==d.seat and a.seat!=d.seat: print(N(b.id),'->',N(a.id),C.may_block(sn,b,a))
