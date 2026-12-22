"""quick v quick to the end: worth at each turn start against who won; fits the logistic"""
import gc; gc.disable()
import sys,io,contextlib,random,time,math; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, quick, worth as W
    from src.ai.mtg import port as P
ids=list(R._decks()); s0,n=int(sys.argv[1]),int(sys.argv[2]); rows=[]; T=time.process_time(); wins={i:[0,0] for i in ids}; turns=0
for k in range(s0,s0+n):
    rng=random.Random(k); a,b=rng.sample(ids,2)
    m=R.build_match(k,a,b,R.BOTS["regular"](3,a),R.BOTS["regular"](4,b)); g=m.game; g.state.options.auto_resolve_triggers=False; P.PORT.start(g); P.rush(g,"")
    seats=list(m.bots); pl={p:quick.Bot(p,"regular",random.Random(k)) for p in seats}; last=0; log=[]
    for _ in range(6000):
        d=P.PORT.decision(g)
        if d is None or g.state.turn_number>60: break
        if g.state.turn_number!=last:
            last=g.state.turn_number; log.append((last,W.value(g,W.Eye.of(g,seats[0]),40),g.state.active_player==seats[0]))
        if not P.PORT.apply(g,quick._move(g,d,pl[d.seat])).ok: P.PORT.apply(g,quick._PASS)
    gc.collect(); gc.freeze()
    if not g.is_game_over(): continue
    w=g.get_winner()==seats[0]; turns+=g.state.turn_number; wins[a if w else b][0]+=1; wins[b if w else a][1]+=1
    rows+=[(t,v,ac,w) for t,v,ac in log]
import json; json.dump(rows,open(f"/tmp/mtg/calib{s0}.json","w"))
print("cpu a game",(time.process_time()-T)/n,"turns",turns/n); print({k[-20:]:v for k,v in wins.items()})
for lo,hi in((1,4),(5,8),(9,12),(13,20),(21,60),(1,60)):
    r=[(v,w) for t,v,ac,w in rows if lo<=t<=hi and abs(v)<900]
    if len(r)<20: continue
    best=min((sum(-math.log(max(1e-9,(1/(1+math.exp(-v/s))) if w else 1-1/(1+math.exp(-v/s)))) for v,w in r)/len(r),s) for s in(3,4,5,6,7,8,9,10,12,14,17,20,25,30))
    print(lo,hi,len(r),"swing",best[1],"loss",round(best[0],3),"right",round(sum((v>0)==w for v,w in r)/len(r),2))
