# per game: walk matches; at the person's turns look for a move (or pair) that can be repeated without end; time loses/preview; compare loses with preview
import sys,os,time,random,json
root=os.path.expanduser("~/lab/look19/m"); os.chdir(root); sys.path.insert(0,root)
import logging; logging.disable(logging.CRITICAL)
from src.table.game import GAME_IDS, table_game, Setup
from src.table.match import Match, Stale
g=sys.argv[1]; budget=float(sys.argv[2]); t0=time.time(); rules=table_game(g); decks=[d.id for d in rules.decks()]
loops={}; one=[]; allv=[]; worst=(0,); lost=0; slips=0; alllost=0; n=0; most=0; differ=[]; seed=0; turns=0
while time.time()-t0<budget:
    rng=random.Random(seed); a,b=rules.first_match() if seed%3==0 else (rng.choice(decks),rng.choice(decks))
    sa,sb=rules.seat_for(a),rules.seat_for(b)
    if sa is not None and sa==sb: a,b=rules.first_match(); sa=rules.seat_for(a)
    if sa==1: a,b=b,a
    seed+=1
    try: m=Match("x",Setup(g,(a,b),0,"regular",seed))
    except Exception as e: print("deal",a,b,repr(e)[:80]); continue
    for step in range(400):
        if m.ended or time.time()-t0>budget: break
        k=0
        while m.bot_to_move and k<300: m.foe_step(); k+=1
        if m.ended: break
        ms=[x for x in m.legal() if not x.disabled_reason]
        if not ms: break
        most=max(most,len(ms)); turns+=1
        for x in rng.sample(ms,min(3,len(ms))):
            t=time.perf_counter(); r=m.ahead([x.id]); one.append(time.perf_counter()-t); n+=1
            t=time.perf_counter(); l=m.loses([x.id]); dt=time.perf_counter()-t; allv.append(dt)
            if dt>worst[0]: worst=(round(dt,3),len(ms),r["lost"],l)
            lost+=r["lost"]; slips+=l; alllost+=r["lost"] and not l
            p=m.preview(x.id)
            if l and not p["ok"]: differ.append((x.id,p.get("reason")))
        if step%4==0:
            for x in ms[:12]:
                if x.kind in loops: continue
                r=m.ahead([x.id]*60)
                if r["played"]==60: t=time.perf_counter(); q=m.ahead([x.id]*300); loops[x.kind]=(x.id[:50],x.label[:40],q["played"],round(time.perf_counter()-t,2))
                else:
                    try: nx=[y for y in m.next_moves(x.id,m.you)[0] if not y.disabled_reason and y.id!=x.id][:8]
                    except Exception: nx=[]
                    for y in nx:
                        r=m.ahead([x.id,y.id]*30)
                        if r["played"]==60: t=time.perf_counter(); q=m.ahead([x.id,y.id]*150); loops[x.kind]=(x.id[:40],y.id[:40],x.label[:30],q["played"],round(time.perf_counter()-t,2)); break
        m.act(rng.choice(ms).id)
q=lambda v,p:round(sorted(v)[int(len(v)*p)]*1000) if v else None
print(g,"matches",seed,"looks",n,"moves most",most,"preview ms p50/p99",q(one,.5),q(one,.99),"loses ms p50/p99/max",q(allv,.5),q(allv,.99),worst,"lost",lost,"slip",slips,"all lose",alllost,"differ",differ[:3],"LOOPS",loops,flush=True)
