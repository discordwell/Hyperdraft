import sys,time,random; sys.path.insert(0,'~/wt/door-look')
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table.guest import Seat, Guest
r=table_game("mtg"); a,b=r.first_match(); best=(0,)
t00=time.time()
for seed in range(6):
    m=Match("a"*16,Setup("mtg",(a,b),None,"regular",seed,{},0)); c=Seat(m,Guest("X")); rng=random.Random(seed); n=0
    while m.ended is None and n<400 and time.time()-t00<200:
        n+=1
        if m.bot_to_move: m.foe_step(); continue
        if m.mover!=m.guest: break
        l=[x for x in m.legal(m.guest) if not x.disabled_reason]
        s=next((x for x in l if x.kind=="send"),None)
        if s:
            line=[s.id,f"home:{s.source}"]*20
            t=time.time(); ids,stop=c.meant(line); t1=time.time(); g=m.ahead(ids,m.guest); t2=time.time()
            best=max(best,(t2-t1,t1-t,len(ids),g["played"],stop and stop[:80]))
            if len(ids)>30 and n>120: break
        go=[x for x in l if x.kind in("land","cast","attack")]
        m.act(rng.choice(go or l).id,m.guest)
print("ahead on the event loop %.2fs, meant in a thread %.2fs, moves %s played %s %s"%best if len(best)>1 else "never")
