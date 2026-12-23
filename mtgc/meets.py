import sys; sys.path.insert(0,'~/wt/mtg-control')
from src.ai.mtg import worth as W, registry as R
W.K["threat"]=.5
ids=list(R._decks())
for d in ids:
    un=tuple(sorted(R.deck_list(d)))
    print(d[:26], {c:[round(x,1) for x in W._meets(c,un,9)[:3]] for c in ("Get Lost","Lightning Helix","No More Lies","Spell Snare","Combustion Technique","Shock")})
