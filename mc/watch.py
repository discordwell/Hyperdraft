import sys,os; sys.path.insert(0,os.environ.get('SNAP','~/wt/minecraft'))
from src.ai.minecraft import registry as R
from src.ai.minecraft.port import PORT, materials
from src.engine import minecraft_core as C
a,b,seed,la,lb=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],sys.argv[5]
m=R.build_match(seed,a,b,R.BOTS[la](1,a),R.BOTS[lb](2,b)); g=m.game; n=0; last=-1
while PORT.outcome(g) is None and n<900:
    w=g.world
    if w.turn!=last:
        last=w.turn; me=w.me
        print(f"\n--- {w.turn} {'NIGHT' if C.night(w) else 'day'} {[a,b][me]} hp {w.seats[me].hp} v {w.seats[1-me].hp} | {materials(w.seats[me].mats)} | hand: {', '.join(w.names[c] for c in w.seats[me].hand)}")
        for i in (0,1): print("     ",[a,b][i],"|".join(",".join(f"{x.card.name} {C.power(w,x)}/{x.hp}{'z' if x.tired else ''}" for x in C.mobs(w,i,l)) or "-" for l in range(3)),"  base",",".join(f"{q}:{w.pieces[p].card.name}/{w.pieces[p].hp}{'!' if w.pieces[p].owner!=i else ''}" for q,p in enumerate(w.grid[i]) if p), "torch" if i==0 else "", w.torch if i==0 else "")
    d=PORT.decision(g); x=m.bots[d.seat].decide(g,d,PORT); n+=1
    PORT.apply(g,x); print("  ",x.label)
print(PORT.outcome(g))
