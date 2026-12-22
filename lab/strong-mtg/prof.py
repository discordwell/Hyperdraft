"""prof.py seconds seed [turns]: where the time of a play-out goes."""
from lab import *
import cProfile, pstats
secs,s0=map(int,sys.argv[1:3]); turns=int(sys.argv[3]) if len(sys.argv)>3 else 8; end=time.time()+secs; rng=random.Random(s0); pr=cProfile.Profile(); n=0; tot=0
while time.time()<end:
    a,b=rng.choice(IDS),rng.choice(IDS); seed=rng.getrandbits(30)
    with contextlib.redirect_stdout(io.StringIO()): g=R.deal(seed,a,b)
    PORT.start(g); seats=list(g.state.players); bots={s:bot(s,"regular",seed+i) for i,s in enumerate(seats)}; k=0
    while (d:=PORT.decision(g)) is not None and k<3000 and g.state.turn_number<40 and time.time()<end:
        k+=1
        if d.kind=="main" and rng.random()<.2 and g.state.turn_number>5:
            w=fork_for_seat(g,d.seat,PORT,random.Random(k)); t=time.perf_counter()
            with uncollected():
                pr.enable(); Q.play_out(w,d.seat,k,turns); pr.disable()
            n+=1; tot+=time.perf_counter()-t
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        if k%12==0: gc.collect()
        PORT.apply(g,act)
print(n,"play-outs",tot/n,"s each, profiled")
s=pstats.Stats(pr); s.sort_stats("cumulative").print_stats(60); s.sort_stats("tottime").print_stats(45)
