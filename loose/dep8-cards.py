import sys
sys.path.insert(0, '~/wt/mend2-depths')
from src.cards.depths.fleets import CARDS, KEYWORDS
for c in CARDS.values(): print(c.name,'|',c.kind,'|',c.text)
print(KEYWORDS)
