import random, json, sys, collections, dataclasses
sys.path.insert(0,'.')
from tests.table.matches import *
def strings(x):
    if isinstance(x,str): yield x
    elif isinstance(x,dict):
        for k,v in x.items(): yield str(k); yield from strings(v)
    elif isinstance(x,(list,tuple)):
        for v in x: yield from strings(v)
for game in GAMES:
    told=collections.Counter(); named=collections.defaultdict(set); ex=None
    for seed in range(0,12,2):
        m=seat_two(game,seed); rng=random.Random(seed)
        for _ in range(60):
            if m.ended: break
            mover=m.mover; reader=next(s for s in m.seats if s!=mover)
            own={i:c.get('name') for i,c in m.board(seat=mover)['cards'].items()}
            n=len(m.seen[reader]); mv=rng.choice(enabled(m,mover)); m.act(mv.id,mover)
            own|={i:c.get('name') for i,c in m.board(seat=mover)['cards'].items()}
            for i,c in own.items(): named[i].add(c)
            for st in m.seen[reader][n:]:
                d=dataclasses.asdict(st)
                board=d.pop('board') or {}
                cards=board.get('cards',{})
                hid={i for i in own if i not in cards or not cards[i].get('name') or cards[i].get('hidden')}
                hit=hid & set(strings([d,{k:v for k,v in board.items()}]))
                hit={i for i in hit if own[i] and own[i]!='?'}
                for i in hit: told[i]+=1; ex=ex or (mv.label,st.label,i,own[i], cards.get(i))
    fixed=[i for i in told if len(named[i])==1]
    print(game,'told hidden ids',len(told),'of these always one name',len(fixed), 'ids multi-named', sum(len(v)>1 for v in named.values()),'/',len(named), str(ex)[:260])
