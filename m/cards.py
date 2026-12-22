import sys,re,collections,json; sys.path.insert(0,'.')
from src.ai.mtg import registry as R
from src.cards import ALL_CARDS
from src.table.games.mtg import DECKS
names=collections.Counter()
for k in DECKS:
    L=R.deck_list(k); print(k,len(L),max(collections.Counter(n for n in L if n not in('Plains','Island','Swamp','Mountain','Forest')).values()))
    names.update(set(L))
print(len(names))
for n in sorted(names):
    c=ALL_CARDS[n]; t=(c.text or '').replace('\n',' / ')
    print(f"{n} | {c.mana_cost} | {t[:210]}")
