import sys; sys.path.insert(0,'.')
from src.ai.mtg.registry import _decks, deck_list
from src.cards import ALL_CARDS
names=sorted({n for d in _decks() for n in deck_list(d)})
print(len(names))
for n in names:
    c=ALL_CARDS[n]
    reqs=getattr(c,'target_requirements',None) or []
    if reqs:
        print(n,[ (getattr(r,'count_type',r),getattr(r,'count',None), r.min_targets() if hasattr(r,'min_targets') else None) for r in reqs])
