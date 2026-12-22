"""where a Pokemon/Magic Hard move overruns its clock: clock on CPU time of this thread with a tiny ceiling -> what is left is what the clock cannot stop"""
import os, sys, time, random
os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
game, secs, seeds = sys.argv[1], float(sys.argv[2]), range(int(sys.argv[3]), int(sys.argv[3])+200)
rules=table_game(game); decks=[d.id for d in rules.decks()]; t0=time.time(); rows=[]
for seed in seeds:
    if time.time()-t0>secs: break
    rng=random.Random(seed)
    for _ in range(200):
        a,b=rng.choice(decks),rng.choice(decks); sa,sb=rules.seat_for(a),rules.seat_for(b)
        if sa in(None,0) and sb in(None,1): break
    m=Match("0"*16,Setup(game,(a,b),rng.randrange(2),"hard",seed))
    start=[0.0]
    # time is up from the first look at the clock on: what a move still takes is what the clock cannot stop
    for bot in m.bots.values():
        for p in (bot,getattr(bot,"planner",None)):
            if p is not None and hasattr(p,"clock"):
                n=[0]
                def c(n=n): n[0]+=1; return n[0]*1e6
                p.clock=c
    while m.ended is None and time.time()-t0<secs*1.2:
        if m.bot_to_move:
            k=m.rules.port.decision(m.game).kind; t=time.thread_time(); m.foe_step(); rows.append((time.thread_time()-t,k,seed,len(m.moves)))
        else:
            L=[x for x in m.legal() if not x.disabled_reason]; m.act(rng.choice(L).id)
rows.sort(reverse=True)
print(game,"moves",len(rows),"CPU s the clock cannot stop: p95 %.2f max %.2f"%(rows[len(rows)//20][0],rows[0][0]),[(round(d,2),k,s,n) for d,k,s,n in rows[:3]],flush=True)
