"""dgen.py lane lanes secs seed: Hard with itself at the table's clock, every ready deck against every other"""
from dl import *
lane,lanes,secs,s0=map(int,sys.argv[1:5]); end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a,b=pairs[k%len(pairs)]; seed=1000*s0+k; g=deal(seed,a,b); bots=[seatbot(MAKE,s,"hard",seed+7*s) for s in (0,1)]; log=[]; ts=[]; turns=[]; t0=0; last=None
    while g.over is None and g.ask is not None and g.turn<60:
        s=g.ask.seat
        if g.ask.kind=="main" and g.step=="main1" and g.turn!=t0 and s==g.active: t0=g.turn; turns.append((g.turn,s,len(log)))
        if last!=s: bots[s].patience.begin()
        last=s; t=time.perf_counter(); m=bots[s].move(g); ts.append(round(time.perf_counter()-t,3)); D.apply(g,m); log.append(m)
    print(json.dumps(dict(k=k,seed=seed,a=a,b=b,win=g.over,T=g.turn,turns=turns,log=log,ts=ts)),flush=True)
