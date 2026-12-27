import sys,random,time
from collections import Counter
from src.ai.pokemon.registry import BOTS,build_match,pairings
from src.ai.pokemon.port import PORT,SEATS
from src.engine import pokemon_core as C
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=pairings(); random.Random(1).shuffle(P)
evolves={x.evolves_from for x in __import__('src.cards.pokemon.printed.cards',fromlist=['CARDS']).CARDS.values()}
for k in range(n):
    a,b=P[k%len(P)]; f=lambda d,s: BOTS[level](s,d)
    m=build_match(1000+k,a,b,f(a,k),f(b,k+99)); g=m.game; last=None; steps=0
    while not g.over if hasattr(g,'over') else PORT.outcome(g) is None:
        d=PORT.decision(g); 
        if d is None: break
        act=m.bots[d.seat].decide(g,d,PORT)
        before=[(x.id,g.face(x).name,x.damage,'ex' in g.face(x).tags,len(x.energy)) for s in g.seats for x in s.mons()]
        PORT.apply(g,act); steps+=1
        for beat in g.beats:
            if beat['do']=='play' and g.cards[beat['cards'][0]].name in("Boss's Orders","Counter Catcher","Prime Catcher") and beat.get('on'):
                me=beat['seat']; x=next(z for z in before if z[0]==beat['on'])
                bench=[z for z in before if g.mon(z[0]) and g.owner(z[0])==1-me]
                c['pull']+=1; last=(g.turn,x[0]); c['pull '+('will evolve' if x[1] in evolves else 'hurt' if x[2] else 'ex' if x[3] else 'other')]+=1
                c['pull ex']+=x[3]; c['pull hurt']+=x[2]>0; c['pull with energy']+=x[4]>0
            if beat['do']=='ko' and last and last==(g.turn,beat['on']): c['pull then ko']+=1
        if steps>4000: break
    c['matches']+=1; c['turns']+=g.turn
print(level,dict(c),round(time.time()-t),'s')
