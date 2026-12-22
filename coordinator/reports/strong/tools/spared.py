import sys; sys.path.insert(0,'.')
from src.engine import faults
import src.engine.hearthstone_core as H
from src.cards.hearth import decks
def count(x,seen):
    if hasattr(x,'skips'): return 1
    if callable(x) or isinstance(x,(str,int,float,bool,type(None),frozenset)): return 0
    if id(x) in seen: return 0
    seen.add(id(x))
    if isinstance(x,dict): return sum(count(v,seen) for v in x.values())
    if isinstance(x,(tuple,list)): return sum(count(v,seen) for v in x)
    try: return sum(count(getattr(x,f,None),seen) for f in faults.fields(x))
    except TypeError: return 0
print(H.__file__.split('.')[-1], len(H.CARDS), sum(count(c,set()) for c in H.CARDS.values()))
