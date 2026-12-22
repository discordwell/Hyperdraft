import sys,io,contextlib; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.cards import ALL_CARDS
    from src.decks.served import ALL_DECKS
    from src.decks.deck import load_deck
from collections import Counter
seen={}
for k,d in ALL_DECKS.items():
    c=Counter(x.name for x in load_deck(ALL_CARDS,d)); print("##",k, "; ".join(f"{n} {x}" for x,n in c.items()))
    for x in c: seen.setdefault(x,ALL_CARDS.get(x))
for x,cd in sorted(seen.items()):
    ch=cd.characteristics
    if any(t.name=="LAND" for t in ch.types): continue
    print(f"{x} | {ch.mana_cost} | {'/'.join(sorted(t.name[:4] for t in ch.types))} | {ch.power}/{ch.toughness} | "+(cd.text or '').replace('\n',' // ')[:230])
