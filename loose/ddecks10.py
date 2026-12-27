import sys; sys.path.insert(0,'.')
from src.wiki.draft import listed
from src.cards.cube.plans import PLANS
from src.engine.draft_core import CARDS
from src.table.games.draft import DECKS
from collections import Counter
for p in DECKS:
    print('\n##',p,PLANS[p].name,'|',PLANS[p].line)
    for n,q in Counter(listed(p)).items():
        d=CARDS.get(n)
        ch=getattr(d,'characteristics',None)
        if d is None or 'LAND' in str(getattr(ch,'types','')): continue
        t=(getattr(d,'text','') or '').replace('\n',' / ')[:170]
        print(q if q>1 else '',n,getattr(ch,'mana_cost',''),f"{getattr(ch,'power','')}/{getattr(ch,'toughness','')}".replace('None/None',''),'::',t)
