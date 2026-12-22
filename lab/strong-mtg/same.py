"""same.py N seed [turns]: N play-outs from positions of Regular with itself: their results and time, to compare trees."""
from lab import *
N,s0=map(int,sys.argv[1:3]); turns=int(sys.argv[3]) if len(sys.argv)>3 else 8; rng=random.Random(s0); out=[]; tot=0
from src.table.ids import Counter, counted
print(C.__file__)
with counted(Counter()):
  while len(out)<N:
    a,b=rng.choice(IDS),rng.choice(IDS); seed=rng.getrandbits(30)
    with contextlib.redirect_stdout(io.StringIO()): g=R.deal(seed,a,b)
    PORT.start(g); seats=list(g.state.players); bots={s:bot(s,"regular",seed+i,False) for i,s in enumerate(seats)}; k=0
    while (d:=PORT.decision(g)) is not None and k<3000 and g.state.turn_number<40 and len(out)<N:
        k+=1
        if d.kind=="main" and rng.random()<.15 and g.state.turn_number>=int(os.environ.get("FROM","0")):
            w=fork_for_seat(g,d.seat,PORT,random.Random(k)); t=time.process_time()
            with uncollected(): r=Q.play_out(w,d.seat,k,turns)
            tot+=time.process_time()-t; out.append(round(r,6))
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        if k%12==0: gc.collect()
        PORT.apply(g,act)
import hashlib
print(hashlib.md5(repr(out).encode()).hexdigest(), f"{tot/len(out):.3f} s each", out[:12])
