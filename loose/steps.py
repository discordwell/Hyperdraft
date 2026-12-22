from src.table.match import Match
from src.table.game import Setup
import json
m=Match("x",Setup("cats",("Couch Empire","Shadow Cats"),0,"regular",3))
for i in range(3):
    while m.foe_step(): pass
    m.act(m.legal()[0].id)
for s in m.steps: print(s.n if hasattr(s,'n') else '', s.kind, s.by, s.label, [ {k:v for k,v in b.items() if k!='set'} for b in s.beats][:4])
