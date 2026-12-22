"""cost.py seconds seed: along matches of Hard with itself, what a guest's glance costs: lines, a try, a play-out by turns."""
from lab import *
secs,s0=map(int,sys.argv[1:3]); rules=table_game("mtg"); end=time.time()+secs; rng=random.Random(s0); rows=[]
from src.ai.mtg.hand import sit
while time.time()<end:
    a,b=rng.choice(IDS),rng.choice(IDS); seed=rng.getrandbits(30)
    with contextlib.redirect_stdout(io.StringIO()): dealt=rules.deal(Setup("mtg",(a,b),None,"hard",seed))
    g=dealt.game; seats=list(g.state.players); bots={s:bot(s,"hard",seed+i) for i,s in enumerate(seats)}; n=0
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<60 and time.time()<end:
        n+=1
        if d.kind=="main" and rng.random()<.25:
            gg=fork(g); sit(gg,d.seat); t=time.perf_counter(); L=rules.lines(gg,d.seat,SHORT and (a if d.seat==seats[0] else b),1.2,n); t1=time.perf_counter()-t
            c=[]
            for i in range(4):
                t=time.perf_counter()
                w=fork_for_seat(g,d.seat,PORT,random.Random(i)); t2=time.perf_counter()-t
                t=time.perf_counter()
                with uncollected(): Q.play_out(w,d.seat,i); 
                c.append((t2,time.perf_counter()-t,w.state.turn_number-g.state.turn_number,w.is_game_over()))
            rows.append((g.state.turn_number,len(L),t1,sum(x[0] for x in c)/4,sum(x[1] for x in c)/4,sum(x[2] for x in c)/4,sum(x[3] for x in c)/4))
            print("T%d lines %d in %.2fs; fork %.3f play %.3f s, turns %.1f over %.2f"%rows[-1],flush=True)
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        if n%12==0: gc.collect()
        PORT.apply(g,act)
    del g,bots,dealt; gc.collect()
