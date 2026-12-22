import sys,time,random; sys.path.insert(0,'~/wt/door')
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table.guest import Seat, Guest
from src.table.thinking import think
from src.ai.core.fork import fork_for_seat
g=sys.argv[1]; r=table_game(g); a,b=r.first_match()
at=r.seat_for(a) or 0
if at: a,b=b,a
po=[];th=[];t0=time.time()
for seed in range(12):
    if time.time()-t0>240: break
    m=Match("a"*16,Setup(g,(a,b),None,"regular",seed,{},0)); rng=random.Random(seed); chair=Seat(m,Guest("X")); n=0
    while m.ended is None and n<250 and time.time()-t0<260:
        n+=1
        if m.bot_to_move: m.foe_step(); continue
        if m.mover!=m.guest: break
        if rng.random()<.2:
            w=fork_for_seat(m.game,m.guest,r.port,random.Random(n)); t=time.time(); r.play_out(w,m.guest,n); po.append(time.time()-t)
        if rng.random()<.03: t=time.time(); think(chair,4.0); th.append(time.time()-t)
        l=[x for x in m.legal(m.guest) if not x.disabled_reason]; m.act(rng.choice(l).id,m.guest)
f=lambda v:"n=%d mean %.3f max %.3f"%(len(v),sum(v)/max(1,len(v)),max(v,default=0))
print(g,"play_out",f(po),"| think(4s)",f(th))
