import sys; sys.path.insert(0,'~/wt/door')
from src.table.match import Match
from src.table.game import Setup
from src.cards.kindling import DECKS, BOOK
import collections
seen=collections.Counter(); ex=[]
for seed in range(8):
    for d in ("orchard","tent","storm","thieves","dawn","fen"):
        # what a stranger can compute: letter+index -> card, from the public deck list
        m=Match("a"*16, Setup("kindling",(d,"tent"),None,"regular",seed))
        me=m.you
        n=0
        while m.foe_step() and n<400: n+=1
        for s in m.steps:
            if s.by=="foe":
                known={}
                for key in [s.source,*s.targets]:
                    if not key: continue
                    if s.kind=="take" or (s.kind=="power" and "under the deck" in s.label and key!=s.source):
                        seat="ab".index(key[0]); name=BOOK.cards[DECKS[(d,"tent")[seat]].cards[int(key[1:])-1]].name
                        shown=key in s.board["cards"]
                        seen[(s.kind,shown)]+=1
                        if len(ex)<6: ex.append((s.label,key,name,shown))
print(seen); [print(e) for e in ex]
