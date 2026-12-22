import sys,time,random; sys.path.insert(0,'~/wt/door')
from src.table.game import table_game, Setup
from src.table.match import Match
g=sys.argv[1]; r=table_game(g); a,b=r.first_match(); pv=[]; bd=[]; ln=[]; t0=time.time()
for seed in range(40):
    if time.time()-t0>150: break
    m=Match("a"*16,Setup(g,(a,b),0,"regular",seed)); rng=random.Random(seed); n=0
    while m.ended is None and n<400 and time.time()-t0<160:
        n+=1
        if m.bot_to_move: m.foe_step(); continue
        l=[x for x in m.legal() if not x.disabled_reason]
        if not l: break
        for x in rng.sample(l,min(2,len(l))):
            t=time.time(); m.preview(x.id); pv.append((time.time()-t,x.label))
        t=time.time(); m.board(); bd.append(time.time()-t)
        m.act(rng.choice(l).id)
    if m.faults: print("fault",m.faults[0]["trace"][-300:])
print(g,"previews",len(pv),"mean %.3f"%(sum(p[0] for p in pv)/len(pv)),"max",max(pv),"board max %.3f"%max(bd))
