"""missed.py botB lane lanes seconds seed: Hard against botB; for each loss of botB in a fight: was there, in its last two decisions with castable
removal in the turn it died or its own turn before, one single cast after which it would have lived through that turn (both else doing the same: Hard plays on by itself)?"""
import sys,os,time,json,copy
name,lane,lanes,secs,s0=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); sys.argv=['x','hard',name,str(lane),'1','0']
exec(open('~/lab/mend-mtg/arena.py').read().split("ids=list(")[0])
ids=list(R._decks()); pairs=[(a,b) for a in ids for b in ids]; random.Random(5).shuffle(pairs)
from src.ai.core.fork import fork
end=time.time()+secs; k=lane-lanes; lost=missed=n=0; kinds=[]
def cast_kills(g,d):
    st=g.state; return [c for c in PORT.legal(g,d) if c.kind=='cast' and not c.disabled_reason and c.source in st.objects and st.objects[c.source].name in KILL and any(t in st.objects and st.objects[t].controller!=d.seat for t in c.targets)]
while time.time()<end:
    k+=lanes; a,b=pairs[k%64]; flip=(k//64+k)%2; seed=1000*s0+k; x,y=(name,'hard') if flip else ('hard',name)
    m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game; PORT.start(g); seats=list(m.bots); names=dict(zip(seats,(x,y))); keep=[]; q=0
    while (d:=PORT.decision(g)) is not None and q<3000 and g.state.turn_number<80:
        q+=1
        if names[d.seat]==name and d.kind in('main','respond') and cast_kills(g,d): keep=[f for f in keep if f[0]>=g.state.turn_number-1]+[(g.state.turn_number,fork(g))]
        act=m.bots[d.seat].decide(g,d,PORT)
        if not PORT.apply(g,act).ok: break
    n+=1; o=PORT.outcome(g)
    if o is None or o.winner is None or names[o.winner]==name: continue
    lost+=1; T=g.state.turn_number; me=next(s for s in seats if names[s]==name)
    keep=[f for f in keep if f[0]>=T-1]; saved=None
    for turn,f in (keep[-1:]+keep[:1]):
        d=PORT.decision(f)
        for c in cast_kills(f,d)[:8]:
            w=fork(f)
            if not PORT.apply(w,c).ok: continue
            bots={s:make(names[s])(1,None)(s) for s in seats}; j=0
            while (e:=PORT.decision(w)) is not None and w.state.turn_number<=T and j<200:
                j+=1
                if not PORT.apply(w,bots[e.seat].decide(w,e,PORT)).ok: break
            if PORT.outcome(w) is None or PORT.outcome(w).winner==me: saved=(k,T,turn,f.state.players[me].life,c.label); break
        if saved: break
    if saved: missed+=1; kinds.append(saved)
    print(json.dumps(dict(lost=lost,missed=missed,n=n,saved=saved)),flush=True)
