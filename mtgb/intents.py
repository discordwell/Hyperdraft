import sys,re; sys.path.insert(0,'~/wt/mtg-balance')
from types import SimpleNamespace as N
from src.ai.mtg import bot as BB
from src.decks.served import ALL_DECKS
from src.cards import ALL_CARDS
served=sorted({e.card_name for d in ALL_DECKS.values() for e in d.mainboard})
for n in served:
    t=ALL_CARDS[n].text or ''
    if 'target' in t.lower(): print(BB._intent(N(card_def=ALL_CARDS[n])), n,'|',re.sub(r'\s+',' ',t)[:330])
