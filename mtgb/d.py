import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
match = table({"board": ["Unholy Annex"] + ["Swamp"] * 10}, {})
print(labels(match)); door = next(l for l in labels(match) if "Ritual Chamber" in l)
do(match, door); print(labels(match))
g=match.game
for o in g.state.objects.values():
    if o.name=="Unholy Annex": print(o.state.unlocked_doors, [ (a.description,a.precondition_fn) for a in o.state.activated_abilities])
