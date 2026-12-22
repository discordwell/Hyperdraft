from lab import *
from src.ai.mtg import advice
seed=0
def go():
    for seed in range(40):
        a=IDS[int(sys.argv[1])]; rules=table_game("mtg"); g=rules.deal(Setup("mtg",(a,a),None,"hard",seed)).game
        bots={s:bot(s,"hard",seed+i,deck=a) for i,s in enumerate(g.state.players)}
        while (d:=PORT.decision(g)) and g.state.turn_number<9:
            if d.kind=="main":
                for w in advice.ways(g,d.seat,None,1.2,1,6)[:1]:
                    if w[-1][1].kind=="activate":
                        world=advice._bot(d.seat,None,1,1.0)._world(g)
                        for k,x in w: advice._their_answers(world,d.seat); r=PORT.apply(world,x); P.let_it_happen(world)
                        c=world.state.pending_choice; print([x.id for k,x in w], c and (c.choice_type,c.prompt,len(c.options),c.player==d.seat), advice._shown(world,d.seat), PORT.decision(world).kind); return
            PORT.apply(g,bots[d.seat].decide(g,d,PORT))
go()
