import sys; sys.path.insert(0,'.')
from src.cards.finance import FINANCE_CARDS, FINANCE_DECKS
from collections import Counter
used=Counter()
for k,d in FINANCE_DECKS.items():
    c=Counter(cd.name for cd in d()); 
    for n in c: used[n]+=1
    print('##',k,sum(c.values()),dict(c))
for n,c in FINANCE_CARDS.items():
    ch=c.characteristics
    print(f"{n} | {ch.mana_cost} | {[t.name for t in ch.types]} | {ch.power}/{ch.toughness} | lev? | decks {used[n]} | {(c.text or '').replace(chr(10),' ')}")
