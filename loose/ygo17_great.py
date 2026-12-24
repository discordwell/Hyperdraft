import sys; sys.path.insert(0,'~/wt/yugioh')
from src.engine import yugioh_core as Y
import src.cards.yugioh.core_cards as C, src.cards.yugioh.core_decks as D
used={n for k in vars(D).values() if isinstance(k,(list,tuple,dict)) for x in (k.values() if isinstance(k,dict) else k) if hasattr(x,'cards') for n in (x.cards if not isinstance(x.cards,dict) else x.cards)}
for n,c in Y.CARDS.items():
    if c.kind=='monster' and (c.atk>=2500 or c.level>=5): print('*' if n in used else ' ', n,c.attribute,c.level,c.atk,'|',c.text[:110])
