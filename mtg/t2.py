import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import *
class L(Passer):
    def decide(self, game,d,port):
        print("FOE", [(a.id,a.label) for a in port.legal(game,d)][:6]); return super().decide(game,d,port)
m = table({"board": ["Mountain"] * 2 + ["Demolition Field"], "library": ["Plains"] * 5},
                  {"board": ["Steam Vents"], "library": ["Island"] * 3}, bot=lambda: L(["Island", "Choose Island"]))
do(m, "Demolition Field on their Steam Vents")
