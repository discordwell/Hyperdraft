from insp import *
g,m,d=upto(613,"izzet","green",17,"main")
s=g.state
def show():
    d2=PORT.decision(g); print(d2.kind,'mine' if d2.seat==d.seat else 'foe',getattr(d2,'step',''),g.turn_manager.step.name,'stack',[getattr(i,'card_id',None) and s.objects[i.card_id].name for i in g.stack.items],[a.label for a in PORT.legal(g,d2)],'hand',[s.objects[i].name for i in s.zones['hand_'+d.seat].objects],'grave',[s.objects[i].name for i in s.zones['graveyard_'+d.seat].objects], [ (o.name,o.id[:4]) for o in s.objects.values() if o.name.startswith('Tersa') and o.zone.name=='BATTLEFIELD'])
show()
PORT.apply(g,[a for a in PORT.legal(g,d) if 'Tersa' in a.label][0]); show()
for _ in range(4):
    dd=PORT.decision(g); PORT.apply(g,[a for a in PORT.legal(g,dd) if a.id=='pass' or 'ass' in a.label or True][0]); show()
