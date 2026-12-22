import sys; sys.path.insert(0,'~/wt/mtg-balance')
from src.ai.mtg import worth as W
from src.cards import ALL_CARDS
for n in ["Soulstone Sanctuary","Restless Reef","Restless Cottage","Restless Anchorage","Ba Sing Se","Island"]: print(n,W._wakes(ALL_CARDS[n].text or ''))
