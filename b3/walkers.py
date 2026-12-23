import os,sys
sys.path.insert(0, os.getcwd())
from src.ai.mtg import registry as R
from src.engine.types import CardType
from src.cards import ALL_CARDS
from src.decks.deck import load_deck
for d in R._decks():
    n={}
    for c in load_deck(ALL_CARDS, R._decks()[d]):
        for t in c.characteristics.types: n[t.name]=n.get(t.name,0)+1
    print(d,n)
