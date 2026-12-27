import sys; sys.path.insert(0,'.')
import re
from src.ai.mtg import registry as R
from src.cards import ALL_CARDS
names={n for d in R._decks() for n in R.deck_list(d)}
for n in sorted(names):
    t=ALL_CARDS[n].text or ''
    if re.search(r'Warp|Kicker|Adventure|Spree|Harmonize|Sneak|Plot|Offspring|Impending|// |Evoke|Bargain|Flashback|Overload|Escape|Gift a|Cycling|Channel|additional cost|Mayhem|Web-sling|Waterbend',t): print(n,'|',re.findall(r'(?:Warp|Kicker|Adventure|Spree|Harmonize|Sneak|Plot|Offspring|Impending|// \w+|Evoke|Bargain|Flashback|Overload|Escape|Gift a|\w*[Cc]ycling|Channel|additional cost|Mayhem|Web-sling|Waterbend)[^(\n]{0,30}',t)[:3])
