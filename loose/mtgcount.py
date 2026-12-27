import sys, collections; sys.path.insert(0,'~/wt/door')
from src.table.games.mtg import *
import src.table.games.mtg as g
from src.table import games
R=[v for k,v in vars(g).items() if hasattr(v,'decks')]
print([ (type(r).__name__) for r in R][:5])
r=R[0]() if isinstance(R[0],type) else R[0]
ds=r.decks if not callable(r.decks) else r.decks()
print(type(ds), list(ds)[:9])
