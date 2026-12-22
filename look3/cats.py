import sys,random,math; sys.path.insert(0,".")
from src.table.game import table_game,Setup
from src.table.match import Match
from src.ai.core.fork import fork_for_seat
r=table_game("cats")
for n0,seed in ((2,3),(4,8)):
    m=Match("t",Setup("cats",r.first_match(),None,"regular",seed,{},0)); n=0
    while n<n0 or m.mover!=m.guest:
        if m.mover==m.guest: m.act(random.Random(n).choice([a for a in m.legal(m.guest) if not a.disabled_reason]).id,m.guest); n+=1
        else: m.foe_step()
    out=[]
    for k in range(6):
        t=fork_for_seat(m.game,m.guest,r.port,random.Random(50+k))
        f=r.searched(t,m.guest,math.inf,4); out.append([(a.id,c,round(w,6)) for a,c,w,_ in f])
    print(seed,len(out[0]),"same for every truth:",all(o==out[0] for o in out))
