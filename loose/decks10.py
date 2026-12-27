import sys; sys.path.insert(0,'.')
from src.table.games import mtg as M
from src.decks.netdecks import NETDECKS
C=M.CARDS
for k,(n,l,c) in M.DECKS.items():
    print('\n##',n,'|',l)
    for e in NETDECKS[k].mainboard:
        d=C.get(e.card_name) or C.get(getattr(e,'card_name','')); q=getattr(e,'quantity',getattr(e,'qty','?'))
        t=(getattr(d,'text','') or '').replace('\n',' / ')[:330]
        if d and 'LAND' in str(d.characteristics.types): print(q,e.card_name,'(land)'); continue
        ch=getattr(d,'characteristics',None)
        print(q,e.card_name,getattr(ch,'mana_cost',''),f"{getattr(ch,'power','')}/{getattr(ch,'toughness','')}",'::',t)
