import random, json, collections
from src.table.games.clankers import GAME
from src.ai.clankers.port import HAND, SEATS, new_game
from src.ai.clankers.bot import Bot, REGULAR as QUICK
import inspect
import src.engine.clankers_core as C
import sys
keys=collections.defaultdict(set); mx=[0,0]; yard=0; kinds=collections.Counter(); ex={}
for seed in range(24):
    ds=list(C.decks()); random.seed(seed)
    a,b=random.sample(ds,2)
    g=new_game(seed,a,b); g.state.log=[]
    bots=[Bot(s,QUICK,random.Random(seed)) for s in SEATS]
    n=0
    while True:
        d=HAND.decision(g)
        if d is None or n>400: break
        acts=HAND.legal(g,d)
        m=bots[SEATS.index(d.seat)].decide(g,d,HAND)
        before=g.copied()
        r=HAND.apply(g,m); n+=1
        for e in GAME.beats(before,g,m,'p1'):
            for k,v in e.items(): keys[e['what']].add(k)
            ex.setdefault(e['what'],e)
        bd=GAME.board(g,'p1')
        mx[0]=max(mx[0],len(bd['you']['robots']),len(bd['foe']['robots'])); yard=max(yard,len(bd['yard']))
        for c in bd['cards'].values(): 
            if 'parts' in c: kinds[len(c['parts'])]+=1
        if bd['attack']: kinds['lanes%d'%len(bd['attack']['lanes'])]+=1
        kinds['yard%d'%len(bd['yard'])]+=1
        kinds['rob%d'%max(len(bd['you']['robots']),len(bd['foe']['robots']))]+=1
for k,v in keys.items(): print(k,sorted(v),ex[k])
print(mx,yard,sorted(kinds.items(),key=lambda x:str(x)))
