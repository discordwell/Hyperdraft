from lab import *
from src.table.match import Match
from src.ai.mtg import advice
seed,T,a,b=int(sys.argv[1]),int(sys.argv[2]),IDS[int(sys.argv[3])],IDS[int(sys.argv[4])]
rules=table_game("mtg"); g=rules.deal(Setup("mtg",(a,b),None,"hard",seed)).game
bots={s:bot(s,"hard",seed+i,deck=(a,b)[i]) for i,s in enumerate(g.state.players)}
n=0
while (d:=PORT.decision(g)):
    if d.kind=="main" and g.state.turn_number>=T:
        w=advice.ways(g,d.seat,None,1.2,1,6)
        print("T",g.state.turn_number,d.seat[-3:])
        for x in w: print("   ",[(k,m.id) for k,m in x])
        n+=1; b=advice._bot(d.seat,None,1,1.0); print('fights',[[m.id for k,m in x] for x in advice._other_fights(g,d.seat,b,w[0])], b.tier.nodes)
        if n>5: break
    PORT.apply(g,bots[d.seat].decide(g,d,PORT))
