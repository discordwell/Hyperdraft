import random,sys,time
from src.table.games.kindling import GAME, board, SIDE
from src.ai.kindling.port import PORT,new_game,SEATS
from src.engine import kindling_core as C
from src.cards.kindling import DECKS
decks=list(DECKS)
said={}
t0=time.perf_counter();n=0
for seed in range(int(sys.argv[1])):
    r=random.Random(seed)
    g=new_game((r.choice(decks),r.choice(decks)),seed)
    for _ in range(300):
        d=PORT.decision(g)
        if d is None: break
        for seat in SEATS:
            b=board(g,seat);n+=1
            for id,c in b['cards'].items():
                for a in c.get('attacks',[]):
                    if a.get('says'): said.setdefault((c['name'],a['name']),{}).setdefault(a['says'],0)
                for f in c.get('can_become',[]):
                    if 'attack' in f: said.setdefault((f['name'],'grown'),{}).setdefault(f['attack']['says'],0)
        acts=[a for a in PORT.legal(g,d) if not a.disabled_reason and a.id!='end'] or [a for a in PORT.legal(g,d) if not a.disabled_reason]
        if r.random()<.1: acts=[a for a in PORT.legal(g,d) if not a.disabled_reason]
        PORT.apply(g,r.choice(acts))
print(n,(time.perf_counter()-t0)/n)
r=random.Random(1)
for k,v in sorted(said.items()):
    print(k,len(v)); 
    for x in r.sample(list(v),min(2,len(v))): print('   ',x)
