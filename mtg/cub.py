import sys; sys.path.insert(0,'~/wt/mtg')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
    from src.table.games import _mtg_board as view
m=table({"board":["Forest"]*3+["Spider Manifestation","Badgermole Cub","Badgermole Cub","Llanowar Elves"],"hand":["Nature's Rhythm"]},{})
print([l for l in labels(m) if "Rhythm" in l], m.board()["you"]["mana"])
do(m,"Tap Llanowar"); print(m.board()["you"]["pool"], [l for l in labels(m) if "Rhythm" in l])
do(m,"Tap Spider"); print(m.board()["you"]["pool"], [l for l in labels(m) if "Rhythm" in l])
