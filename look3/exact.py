"""Does how a line fares, or which lines are told, hang on what is truly hidden? The same seat's view with K different truths."""
import sys, random, time, math
sys.path.insert(0,".")
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table.guest import Seat, Guest
from src.table import thinking
from src.ai.core.fork import fork_for_seat
gid=sys.argv[1]; K=6; T=int(sys.argv[2]) if len(sys.argv)>2 else 240
rules=table_game(gid)
worst=[]
for seed in (3,8,11,14):
    you,foe=rules.first_match()
    decks=[you,foe]
    s=rules.seat_for(you)
    if s==1: decks=[foe,you]
    m=Match(f"t{seed}",Setup(gid,tuple(decks),None,"regular",seed,{},0))
    seat=m.guest; n=0; end=time.time()+40
    while m.ended is None and n<14 and time.time()<end:
        if m.mover==seat:
            mv=[a for a in m.legal(seat) if not a.disabled_reason]
            pick=random.Random(seed*100+n).choice(mv) ; m.act(pick.id,seat); n+=1
        else: m.foe_step()
    while m.ended is None and m.mover!=seat: m.foe_step()
    if m.ended: print(gid,seed,"over"); continue
    game=m.game; chair=Seat(m,Guest("X"))
    truths=[fork_for_seat(game,seat,rules.port,random.Random(1000+k)) for k in range(K)]
    view=[rules.board(t,seat) for t in truths]
    same=all(v==view[0] for v in view)
    d=rules.hand.decision(game); own=[(a,) for a in rules.hand.legal(game,d) if not a.disabled_reason][:3]
    for line in own[:2]:
        res=[]
        for k,t in enumerate(truths):
            r=[rules.try_line(t,seat,line,7000+i) for i in range(T)]
            res.append(r)
        if res[0][0] is None: print(gid,"cannot play out"); break
        means=[sum(r)/T for r in res]; var=sum(sum((x-mu)**2 for x in r)/(T-1) for r,mu in zip(res,means))/K
        g=sum(means)/K; chi=sum((mu-g)**2 for mu in means)/(var/T) if var>1e-9 else 0
        print(gid,seed,"view same",same,line[0].id[:24],"means",[round(x,3) for x in means],"deals told apart by truth:",sum(len({round(r[i],9) for r in res})>1 for i in range(T)),"of",T,"chi2 if independent %.1f"%chi,flush=True)
    continue
    same_seed=[[tuple(a.id for a in l) for l in rules.lines(t,seat,chair.deck,3.0,5)][:1] for t in truths]
    0 and print(gid,seed,"first line told, by truth:",len({str(x) for x in same_seed}),"different of",K,flush=True)
