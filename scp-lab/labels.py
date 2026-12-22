import sys,random; sys.path.insert(0,'~/wt/scp')
from src.ai.scp.registry import pairings, BOTS
from src.table import match as M
from src.table.games.scp import GAME
import inspect
bad={}
n=int(sys.argv[1])
P=pairings()
from src.engine import scp_core as C
from src.cards.scp.site import DECKS, FRONT
from src.ai.scp.port import Game, SEATS
from src.ai.scp import quick
for i in range(n):
    g,t=P[i%len(P)]; a,b=DECKS[g],DECKS[t]
    game=Game(C.deal((a.boss,list(a.cards)),(b.boss,list(b.cards)),i,FRONT)); rng=random.Random(i)
    while game.site.over is None:
        s=game.site; seat=SEATS[s.to_move()[0]]
        moves=[a for a in GAME.hand.legal(game,GAME.hand.decision(game)) if not a.disabled_reason]
        cards=GAME.board(game,seat)["cards"]
        same=lambda ids:[cards.get(i,{}).get("name",i) if isinstance(i,str) else i for i in ids]
        told={}
        for a in moves:
            d=same([a.kind,a.source,*a.targets,*a.modes,a.placement,a.x])
            for i2 in [a.source,*a.targets]:
                if i2 is not None and i2 not in cards: bad["missing "+a.label.split(':')[0]]=(a.label,i2)
            if told.setdefault(a.label,d)!=d: bad[a.label.split(':')[0]]=(a.label,told[a.label],d)
        s.do(rng.choice(s.moves()) if rng.random()<.6 else quick.pick(s,rng))
for k,v in bad.items(): print(k,v)
print("done",len(bad))
