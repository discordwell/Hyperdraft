import os,sys
sys.path.insert(0, os.getcwd())
from src.ai.mtg import registry as R
from src.cards import ALL_CARDS
from src.decks.deck import load_deck
seen={}
for d in R._decks():
    for c in load_deck(ALL_CARDS, R._decks()[d]):
        seen.setdefault(c.name,(c,set()))[1].add(d[:14])
for n,(c,ds) in sorted(seen.items(), key=lambda p:str(sorted(t.name for t in p[1][0].characteristics.types))):
    ch=c.characteristics
    print('|'.join(t.name[:4] for t in ch.types), n, ch.power, ch.toughness, ch.mana_cost, sorted(ds), (c.text or '')[:150].replace('\n',' / '))
