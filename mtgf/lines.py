import sys,io,contextlib,random,time; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.match import Match
G=table_game("mtg"); ids=[d.id for d in G.decks()]
from src.ai.core.fork import fork_for_seat
m=Match("0"*16,Setup("mtg",(ids[int(sys.argv[1])],ids[int(sys.argv[2])]),0,"regular",4))
import inspect
last=0
while not m.ended and m.steps[-1].board["turn"]<14:
    if m.foe_step(): continue
    b=m.steps[-1].board
    seat=m.you if hasattr(m,"you") and isinstance(m.you,str) else None
    g=m._game if hasattr(m,"_game") else m.game; from src.ai.mtg import port as P
    d=P.PORT.decision(g); seat=d.seat
    if d.kind=="main" and b["turn"]!=last:
        last=b["turn"]; t=time.time(); L=G.lines(g,seat,ids[int(sys.argv[1])],4,3)
        print("turn",last,round(time.time()-t,1))
        for l in L: print("   "," / ".join(a.label for a in l))
        w=[]; 
        for l in L:
            x=fork_for_seat(g,seat,P.PORT,random.Random(1)); ok=True
            for a in l:
                r=G.hand.apply(x,a); ok=ok and r.ok
                if not r.ok: print("REFUSED",a.id,r.reason); break
            t=time.time(); w.append((round(G.play_out(x,seat,1),2),round(time.time()-t,2)))
        print("   ",w)
        for a in L[0]:
            r_=m.act(a.id)
            if r_: print("ACT",r_); break
        continue
    L=G.lines(g,seat,ids[int(sys.argv[1])],4,3)
    a=L[0][0] if L else m.legal()[0]
    m.act(a.id)
