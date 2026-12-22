"""trace.py k seed: one match of missed.py again; Regular's decisions with castable removal in the last three turns, and what Hard did"""
import sys
K,s0=int(sys.argv[1]),int(sys.argv[2]); src=open('~/lab/mend-mtg/missed.py').read(); sys.argv=['x','regular','0','1','0',str(s0)]
exec(src.split("lucky=0\n")[0]); from src.engine.queries import get_power,is_creature
k=K; a,b=pairs[k%64]; flip=(k//64+k)%2; seed=1000*s0+k; x,y=(name,'hard') if flip else ('hard',name)
m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game; PORT.start(g); seats=list(m.bots); names=dict(zip(seats,(x,y))); out=[]; q=0
while (d:=PORT.decision(g)) is not None and g.state.turn_number<80:
    q+=1
    if q%12==0: gc.collect()
    st=g.state; kills=[]; bot=m.bots[d.seat]
    if names[d.seat]==name and d.kind in('main','respond'): kills=sorted({st.objects[c.source].name for c in cast_kills(g,d)}); 
    foe=next(s for s in seats if s!=d.seat); bodies=[o for o in map(st.objects.get,st.zones['battlefield'].objects) if is_creature(o,st)]
    show=lambda who:[f"{o.name} {get_power(o,st)}{' T' if o.state.tapped else ''}" for o in bodies if o.controller==who]
    was=(st.turn_number,names[d.seat][:4],d.kind,'life',st.players[d.seat].life,'v',st.players[foe].life,show(d.seat),'v',show(foe),kills)
    act=bot.decide(g,d,PORT)
    if kills or act.kind not in('pass',): out.append(was+(bot.wary and 'wary','->',act.label[:80]))
    if not PORT.apply(g,act).ok: break
T=g.state.turn_number; print('MATCH',k,a,b,'over in turn',T,'won by',names.get(PORT.outcome(g).winner))
for o in out:
    if o[0]>=T-2: print('  ',*o)
