import sys; sys.path.insert(0,'~/wt/mtg')
from src.table.game import Setup
from src.table.games.mtg import GAME
from src.ai.mtg import registry as R, port as P
from src.engine.types import ZoneType, CardType
from src.cards.mtg import CARDS
import json
ids=list(R._decks()); names=sorted({n for d in ids for n in R.deck_list(d)})
print(len(names)); 
import re
for n in names:
    c=CARDS[n]; t=c.text or ''
    if re.search(r"\b(warp|flashback|harmonize|escape|spree|kicker|kicked|additional cost|omen|adventure|plot|convoke|waterbend|collect evidence|costs? \{?\d|rather than|without paying|bargain|foretell|delve|cycling|cast this|unlock|level|crew|offspring|gift|impending|disguise|cloak|freerunning|mayhem|sneak|web-slinging|station|affinity)\b",t,re.I) or '//' in n or '//' in t:
        print('*',n,c.mana_cost,'|',re.sub(r'\s+',' ',t)[:420])
