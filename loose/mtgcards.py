import sys; sys.path.insert(0,'~/wt/door')
from src.table.games import mtg
import src.cards.mtg as M
import pkgutil
try:
    from src.cards.mtg import decks as D
    print([k for k in dir(D) if not k.startswith('_')][:40])
except Exception as e: print('no decks mod',e)
print([m.name for m in pkgutil.iter_modules(M.__path__)])
