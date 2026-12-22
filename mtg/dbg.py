import sys,io,contextlib,random,time; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.match import Match
from src.ai.core.fork import fork_for_seat
from src.ai.mtg import port as P
G=table_game("mtg"); ids=[d.id for d in G.decks()]
m=Match("0"*16,Setup("mtg",(ids[1],ids[2]),0,"regular",4))
last=0
while not m.ended:
    if m.foe_step(): continue
    g=m.game; d=P.PORT.decision(g); seat=d.seat; t=m.steps[-1].board["turn"]
    if t==3 and d.kind=="main":
        x=fork_for_seat(g,seat,P.PORT,random.Random(1))
        for lab in ("Restless Cottage","Bat"):
            L=G.hand.legal(x,G.hand.decision(x)); print([a.label for a in L][:12])
            a=next((a for a in L if lab in a.label),None)
            print(a and a.id, a and G.hand.apply(x,a)); print(P.PORT.decision(x))
        break
    bot=G.bot(seat,ids[1],"hard",3)
    w=fork_for_seat(g,seat,P.PORT,random.Random(3)); L=G.lines(g,seat,ids[1],60,3)[0]
    for a in L:
        try: r=m.act(a.id)
        except Exception as e: print("X",a,e); break
        if r: print(r); break
