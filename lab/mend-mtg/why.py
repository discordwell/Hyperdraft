"""why.py k seed: the match of the arena again, and Regular's decisions in the last three turns while it could cast removal"""
import sys
k,s0=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x','hard','regular','0','1','0']
exec(open('~/lab/mend-mtg/arena.py').read().split("t_end=")[0])
from src.ai.mtg.words import Words
from src.engine.queries import get_power,is_creature
a,b=pairs[k%64]; flip=(k//64+k)%2; seed=1000*s0+k; x,y=('regular','hard') if flip else ('hard','regular')
m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game; PORT.start(g); seats=list(m.bots); names=dict(zip(seats,(x,y))); out=[]
while (d:=PORT.decision(g)) is not None and g.state.turn_number<80:
    bot=m.bots[d.seat]; act=bot.decide(g,d,PORT); st=g.state
    if names[d.seat]=='regular':
        legal=PORT.legal(g,d); kills=sorted({st.objects[c.source].name for c in legal if c.kind=='cast' and not c.disabled_reason and c.source in st.objects and st.objects[c.source].name in KILL})
        foe=next(s for s in seats if s!=d.seat); bodies=[o for o in map(st.objects.get,st.zones['battlefield'].objects) if is_creature(o,st)]
        if kills: out.append((st.turn_number,d.kind,str(getattr(g.turn_manager.turn_state,'step','')).split('.')[-1],'life',st.players[d.seat].life,'theirs',st.players[foe].life,'foe',[(o.name,get_power(o,st),'T' if o.state.tapped else '') for o in bodies if o.controller==foe],'mine',[(o.name,get_power(o,st)) for o in bodies if o.controller==d.seat],kills,'reach' if bot.wary else '-','->',act.label[:70]))
    elif d.kind in('main','attack') or act.kind=='cast': out.append((st.turn_number,'HARD',act.label[:90]))
    PORT.apply(g,act)
T=g.state.turn_number
print('MATCH',k,a,b,'over turn',T,'winner',names.get(PORT.outcome(g).winner))
for o in out:
    if o[0]>=T-2: print('  ',*o)
