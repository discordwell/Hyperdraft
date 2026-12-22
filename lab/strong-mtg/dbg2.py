from lab import *
exec(open("dbg.py").read().split("n=0\n")[0].split("from lab import *\n")[1])
from src.ai.mtg import advice
while (d:=PORT.decision(g)):
    if d.kind=="main" and g.state.turn_number>=T:
        w=advice.ways(g,d.seat,None,1.2,1,6)[0]; b=advice._bot(d.seat,None,1,1.0); world=b._world(g)
        for k,a in w:
            advice._their_answers(world,d.seat); x=PORT.decision(world); print(k,a.id,"| asked",x.kind,x.seat==d.seat,world.state.turn_number)
            if k=="attack": print([len(c.attackers) for c in advice._attacks(world,d.seat,a)]); break
            print(PORT.apply(world,a)); P.let_it_happen(world)
        break
    PORT.apply(g,bots[d.seat].decide(g,d,PORT))
