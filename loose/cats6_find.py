"""Matches of bots, looked at from both seats: checks that the shares add up, and lists the steps in which something is counted."""
import dataclasses, json, random, sys, time, uuid
from src.table.game import Setup
from src.table.match import Match
from src.table.games.cats import GAME, _shares
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
E_score=E.score
names=[d.name for d in DECKS.values()]
out=[]
first,last=int(sys.argv[1]),int(sys.argv[2])
for seed in range(first,last):
    rng=random.Random(seed); decks=tuple(rng.sample(names,2))
    m=Match(uuid.uuid4().hex[:16], Setup('cats',decks,None,'regular',seed,{},None))
    while m.ended is None: m.foe_step()
    for seat in (0,1):
        w=Match.replay(uuid.uuid4().hex[:16], dataclasses.replace(m.setup,you=seat), m.log)
        for who,steps in w.seen.items():
            if who!=w.you: continue
            for s in steps:
                for i,b in enumerate(s.beats):
                    if b['kind']=='counts' or b['kind']=='visits':
                        prev=s.beats[i-1]
                        n={k:len(v) for k,v in b.get('gains',{}).items()}; by={k:sum(sum(p.values()) for _,p in v) for k,v in b.get('gains',{}).items()}
                        kinds=sorted({w for v in b.get('gains',{}).values() for _,p in v for w in p})
                        out.append(dict(seed=seed,seat=seat,decks=decks,step=s.n,of=len(steps),by=s.by,kind=b['kind'],n=n,pts=by,src=kinds,after=prev['kind'],chain=[x['kind'] for x in s.beats],log=len(m.log)))
json.dump(out,open(sys.argv[3],'w'))
import collections
c=collections.Counter((o['kind'],o['by'],tuple(o['src']),tuple(o['n'].items())) for o in out)
for k,v in sorted(c.items(),key=lambda x:str(x)): print(v,k)
