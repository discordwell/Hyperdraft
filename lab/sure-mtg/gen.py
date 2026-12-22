"""gen.py lane lanes seconds seed tier: Hard with itself at the table's clock, one json line a match: how to make it again, and where each turn begins."""
from lab import *
lane,lanes,secs,s0=map(int,sys.argv[1:5]); tier=sys.argv[5] if len(sys.argv)>5 else "hard"
end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a,b=pairs[k%64]; seed=1000*s0+k; m=Watched(seed,a,b); g=m.g
    bots={s:bot(s,tier,seed+7*i) for i,s in enumerate(m.seats)}; turns=[]; ts=[]; last=None; bad=None
    while (d:=PORT.decision(g)) is not None and len(m.log)<3000 and g.state.turn_number<80:
        T=g.state.turn_number
        if last!=d.seat: bots[d.seat].patience.begin()
        last=d.seat
        if d.kind=="main" and d.seat==g.turn_manager.active_player and (not turns or turns[-1][0]!=T): turns.append((T,m.seats.index(d.seat),len(m.log)))
        t=time.perf_counter(); act=ask(bots[d.seat],g,d); ts.append(round(time.perf_counter()-t,3))
        if len(ts)%12==0: gc.collect()
        r=m.apply(act.id)
        if not r.ok: bad=f"{act.id} {r.reason}"; break
    o=PORT.outcome(g); w=None if o is None or o.winner is None else m.seats.index(o.winner)
    print(json.dumps(dict(k=k,seed=seed,a=a,b=b,win=w,cause=o and o.cause,T=g.state.turn_number,bad=bad,turns=turns,log=m.log,ts=ts,mb=mb())),flush=True)
    del m,g,bots; gc.collect()
