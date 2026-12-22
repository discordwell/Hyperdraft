import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import *
def show(m): 
    b=m.board(); print([ (s.by,s.kind,s.label) for s in m.steps[-6:]]); print(b['step'],b['active'],b['ask'] and (b['ask']['kind'],b['ask']['prompt']), len(b['you']['hand']), names(m,'you','hand')); print(labels(m)[:12])
m = table({"board": ["Plains"] * 5, "hand": ["Ultima"] + ["Plains"] * 8}, {"board": ["Llanowar Elves"]})
show(m); do(m,"Cast Ultima"); show(m)
m = table({"board": ["Mountain"] * 3 + ["Monument to Endurance"], "hand": ["Tersa Lightshatter", "Shock"]}, {})
show(m); do(m,"Cast Tersa"); show(m); do(m,"Choose your Shock"); show(m)
m = table({"board": ["Mountain"] * 2 + ["Demolition Field"], "library": ["Plains"] * 5},
                  {"board": ["Steam Vents"], "library": ["Island"] * 3}, bot=lambda: Passer(["Island", "Choose Island"]))
do(m, "Demolition Field on their Steam Vents"); show(m); do(m,"Choose your Plains"); show(m); print(names(m,'foe','lands'))
