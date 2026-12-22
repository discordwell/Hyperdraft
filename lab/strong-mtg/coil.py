from replay import *
m,c=at("5feb3a1a02aa4926",10); g=m.game; o=next(x for i,x in g.state.objects.items() if i.endswith("bd") and x.name.startswith("Marang")); 
print(o.name,o.zone,o.owner==c.seat, getattr(o,"activated_abilities",None), {k:v for k,v in vars(o.state).items() if "activ" in k})
print([ (x.name, x.zone.name, bool(vars(x.state).get("activated_abilities")) or len(getattr(x,"activated_abilities",[]) or [])) for x in g.state.objects.values() if x.name.startswith("Marang")])
for t in range(2,12):
    m2,c2=at("5feb3a1a02aa4926",t); ob=[x for x in m2.game.state.objects.values() if x.name.startswith("Marang") and x.zone.name=="HAND" and x.owner==c2.seat]
    print(t,[(x.id[-3:]) for x in ob],[a.label for a in m2.legal(c2.seat) if "Coil" in a.label])
