import sys,random,time
from collections import Counter
from src.ai.clankers.registry import BOTS,build_match,pairings
from src.ai.clankers.port import PORT
from src.engine import clankers_core as C
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=pairings(); random.Random(2).shuffle(P)
for k in range(n):
    a,b=P[k%len(P)]; m=build_match(7000+k,a,b,BOTS[level](a,k),BOTS[level](b,k+99)); g=m.game
    for step in range(3000):
        d=PORT.decision(g)
        if d is None: break
        s=g.state; seat=s.active; me=s.seats[seat]
        act=m.bots[d.seat].decide(g,d,PORT)
        pre=(s.phase,s.turn,s.active,s.fought)
        mv=str(act.id)
        if s.phase=='main' and d.kind=='main' and mv.startswith('fight'):
            could=[r for r in me.floor if C.why_no_attack(s,r) is None or r.id in s.sent]
            c['attacks']+=1; c['could']+=len(could); c['sent']+=len(s.sent); c['all sent']+=len(s.sent)==len(could)
            foe=s.seats[1-seat]
            c[f'ready foe {min(3,sum(C.why_no_block(b) is None for b in foe.floor))} attacks']+=1
        if s.phase=='main' and d.kind=='main' and mv.startswith('end'):
            could=[r for r in me.floor if C.why_no_attack(s,r) is None]
            c['ends']+=1; c['ends could attack']+= (not s.fought and bool(could)); c['ends left compute']+=me.compute>0; c['compute left']+=me.compute
            yard=[p for p in s.yard if any(C.free_mounts(r)>=p.card.size for r in me.floor if r.card.kind==C.CHASSIS)]
            c['ends yard parts takeable by foe']+=len(s.yard)
        if s.phase=='block' and d.kind=='block':
            i=1-s.active
            if ('blk',s.turn,k) not in c:
                c[('blk',s.turn,k)]=1
                fr=[b for b in s.seats[i].floor if C.why_no_block(b) is None]; tot=sum(C.power(s,s.active,C.find(s,x)[1]) for x in s.sent)
                c['block asks']+=1; c['block pairs possible']+=min(len(fr),len(s.sent)); 
                c['_life'+('low' if s.seats[i].life<=2*tot else 'high')]+=1
        if s.phase=='block' and mv.startswith('hold'):
            i=1-s.active; c['blocks made']+=len(s.blocks); c['blocked none']+=not s.blocks
            tot=sum(C.power(s,s.active,C.find(s,x)[1]) for x in s.sent); L='low' if s.seats[i].life<=2*tot else 'high'
            fr=[b for b in s.seats[i].floor if C.why_no_block(b) is None]
            c[f'{L} made']+=len(s.blocks); c[f'{L} possible']+=min(len(fr),len(s.sent))
        if d.kind=='mulligan' and mv.startswith('back under'):
            x=mv.split(':')[-1] if ':' in mv else mv.split()[-1]
            c['mull back']+=1
        PORT.apply(g,act)
    s=g.state; c['matches']+=1; c['turns']+=s.turn; c['won first']+=s.winner==0
print(level,round(time.time()-t),'s')
for k in sorted((k for k in c if isinstance(k,str))): print(k,c[k])
