import sys; sys.path.insert(0,"~/wt/mtg")
from tests.table.mtg_table import lay
from src.ai.mtg import win
for n in (6,7,9):
    g,me,foe=lay({"board":["Fecund Greenshell"]*8},{"life":9,"board":["Llanowar Elves"]*n}); print(n,win.short(g,me)[0])
