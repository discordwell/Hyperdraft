import sys; sys.path.insert(0,'~/wt/mtg-control')
from src.ai.mtg import worth as W, registry as R
un=tuple(sorted(R.deck_list('mono_red_netdeck')))
for n in (1,3,5): print(n,[round(x,2) for x in W._burnt(un,n,6)])
