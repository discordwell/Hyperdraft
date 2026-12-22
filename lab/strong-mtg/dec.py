"""dec.py secs seed: over play-outs of 8 turns with no early stop, how often the value at a turn's start passes a mark and what the end then says."""
from lab import *
secs,s0=map(int,sys.argv[1:3]); end=time.time()+secs; rng=random.Random(s0); rows=[]
val=W.value; seen=[]
def spy(world,eye,*a,**kw):
    v=val(world,eye,*a,**kw); seen.append((world.state.turn_number,v)); return v
Q.DECIDED=1e9; W.value=spy
while time.time()<end:
    a,b=rng.choice(IDS),rng.choice(IDS); g=R.deal(rng.getrandbits(30),a,b)
    PORT.start(g); seats=list(g.state.players); bots={s:bot(s,"regular",i,False) for i,s in enumerate(seats)}; k=0
    while (d:=PORT.decision(g)) is not None and k<3000 and g.state.turn_number<40 and time.time()<end:
        k+=1
        if d.kind=="main" and rng.random()<.25 and g.state.turn_number>3:
            w=fork_for_seat(g,d.seat,PORT,random.Random(k)); seen.clear()
            with uncollected(): Q.play_out(w,d.seat,k,8)
            r=(2000 if w.get_winner()==d.seat else -2000) if w.is_game_over() else seen[-1][1]
            rows.append(([v for _,v in seen],r))
        with uncollected(): act=bots[d.seat].decide(g,d,PORT)
        if k%12==0: gc.collect()
        PORT.apply(g,act)
for m in (40,60,80,100,150):
    hit=[(next(v for v in vs if abs(v)>m),r) for vs,r in rows if any(abs(v)>m for v in vs)]
    print(m,"passed in",len(hit),"of",len(rows),"end agrees",sum(1 for v,r in hit if v*r>0),"mean chance off",round(sum(abs((v>0)-1/(1+math.exp(max(-30,min(30,-r/22))))) for v,r in hit)/max(1,len(hit)),3))
