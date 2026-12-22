import sys,io,contextlib,random,time; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.match import Match
from src.ai.core.fork import fork_for_seat
from src.ai.mtg import port as P, quick, worth as W
G=table_game("mtg"); ids=[d.id for d in G.decks()]
m=Match("0"*16,Setup("mtg",(ids[1],ids[2]),0,"regular",4))
last=0
while not m.ended:
    if m.foe_step(): continue
    g=m.game; d=P.PORT.decision(g); seat=d.seat; t=m.steps[-1].board["turn"]
    L=G.lines(g,seat,ids[1],4,3)
    if t==11 and d.kind=="main":
        x=fork_for_seat(g,seat,P.PORT,random.Random(1)); foe=P._other(x,seat)
        for a in L[0]: G.hand.apply(x,a)
        print([a.label for a in L[0]]); print("after line", x.state.turn_number, x.turn_manager.phase, P.PORT.decision(x), {p:q.life for p,q in x.state.players.items()}, "me",seat)
        P.rush(x,""); pl={p:quick.Bot(p,"regular",random.Random(1)) for p in x.state.players}
        for _ in range(60):
            d=P.PORT.decision(x)
            if d is None: break
            a=quick._move(x,d,pl[d.seat]); print("  ",x.state.turn_number,"me " if d.seat==seat else "foe",d.kind,a.id[:70],P.PORT.apply(x,a).ok,{p==seat and "me" or "foe":q.life for p,q in x.state.players.items()})
        print(x.is_game_over(),x.get_winner()); break
    for a in L[0] if L else [m.legal()[0]]:
        try:
            if m.act(a.id): break
        except Exception: break
        if P.PORT.decision(m.game) is None or P.PORT.decision(m.game).seat!=seat: break
