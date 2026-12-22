"""reach.py lane lanes seconds seed margins...: the same matches of Hard against Regular for each margin of ``_in_reach`` (off = never, as before the
mend). For each loss of Regular: held = it ended its last own turn with removal it could have cast at a creature of theirs. One json line a match."""
import sys,json,time
lane,lanes,secs,s0=map(int,sys.argv[1:5]); margins=sys.argv[5:]; mine=(lane,lanes,secs,s0); sys.argv=['x','hard','regular',str(lane),'1','0']
exec(open('~/lab/mend-mtg/arena.py').read().split("ids=list(")[0])
from src.engine.queries import get_power,is_creature
lane,lanes,secs,s0=mine; ids=list(R._decks()); pairs=[(a,b) for a in ids for b in ids]; random.Random(5).shuffle(pairs)
def kills(g,d):
    st=g.state; return [c for c in PORT.legal(g,d) if c.kind=='cast' and not c.disabled_reason and c.source in st.objects and st.objects[c.source].name in KILL and any(t in st.objects and st.objects[t].controller!=d.seat and st.objects[t].zone.name=='BATTLEFIELD' and is_creature(st.objects[t],st) for t in c.targets)]
OLD=not hasattr(BB.Bot,"_in_reach")
def reach(margin):
    if margin=='off': return lambda s,g: False
    def f(s,g):
        st=g.state; p=sum(get_power(o,st)*(2 if BB.has_ability(o,'double_strike',st) else 1) for o in map(st.objects.get,st.zones['battlefield'].objects) if o.controller!=s.seat and is_creature(o,st))
        return p>0 and p+int(margin)>=st.players[s.seat].life
    return f
def play(k,margin):
    if not OLD: BB.Bot._in_reach=reach(margin)
    a,b=pairs[k%64]; flip=(k//64+k)%2; seed=1000*s0+k; x,y=('regular','hard') if flip else ('hard','regular')
    m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game; PORT.start(g); seats=list(m.bots); names=dict(zip(seats,(x,y))); q=0; end=None; worst=0
    while (d:=PORT.decision(g)) is not None and q<3000 and g.state.turn_number<80:
        q+=1
        if q%12==0: gc.collect()
        t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); t=time.process_time()-t
        if names[d.seat]=='regular':
            worst=max(worst,t)
            if d.kind=='main' and act.id=='pass': st=g.state; end=(st.turn_number,st.players[d.seat].life,sorted({st.objects[c.source].name for c in kills(g,d)}))
        if not PORT.apply(g,act).ok: break
    o=PORT.outcome(g); T=g.state.turn_number
    return dict(k=k,margin=margin,win=o and o.winner and names[o.winner],T=T,held=end if end and end[2] and end[0]>=T-2 else None,worst=round(worst,2))
stop=time.time()+secs; k=lane-lanes
while time.time()<stop:
    k+=lanes
    for margin in margins:
        r=play(k,margin); gc.collect(); r['mb']=int(open('/proc/self/statm').read().split()[1])*4//1024; print(json.dumps(r),flush=True)
