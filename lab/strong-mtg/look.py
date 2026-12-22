"""look.py secs seed [kinds]: along matches of Hard with itself, the lines a guest is offered, in words, with what they cost."""
from lab import *
from src.ai.mtg.hand import sit
from collections import Counter
secs,s0=map(int,sys.argv[1:3]); kinds=set((sys.argv[3] if len(sys.argv)>3 else "main,attack,block,mulligan,choice,target,respond").split(",")); rules=table_game("mtg"); end=time.time()+secs; rng=random.Random(s0)
quiet=os.environ.get("QUIET"); bad=Counter(); n_l=Counter(); t_l=Counter(); c_l=Counter(); done=Counter()
while time.time()<end:
    a,b=rng.choice(IDS),rng.choice(IDS); seed=rng.getrandbits(30)
    with contextlib.redirect_stdout(io.StringIO()): dealt=rules.deal(Setup("mtg",(a,b),None,"hard",seed))
    g=dealt.game; seats=list(g.state.players); bots={s:bot(s,"hard",seed+i) for i,s in enumerate(seats)}; n=0
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<60 and time.time()<end:
        n+=1
        if d.kind in kinds and rng.random()<(.25 if d.kind in("main","respond") else .6):
            gg=fork(g); sit(gg,d.seat); deck=(a if d.seat==seats[0] else b)
            t=time.perf_counter(); L=rules.lines(gg,d.seat,deck,1.2,n); t1=time.perf_counter()-t
            n_l[d.kind]+=len(L); t_l[d.kind]+=t1; c_l[d.kind]+=1
            for line in L:
                w=fork_for_seat(gg,d.seat,PORT,random.Random(5)); ok=rules.play_line(w,d.seat,line); done[d.kind,ok]+=1
            if not quiet:
                print(f"== T{g.state.turn_number} {d.kind} {SHORT[deck]} {len(L)} lines {t1:.2f}s",flush=True)
                for line in L: print("   -","; ".join(rules.line(line)))
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        if n%12==0: gc.collect()
        PORT.apply(g,act)
    del g,bots,dealt; gc.collect()
for k in c_l: print(k,c_l[k],"asked, lines",round(n_l[k]/c_l[k],1),"secs",round(t_l[k]/c_l[k],2),"played whole",done[k,True],"of",done[k,True]+done[k,False])
