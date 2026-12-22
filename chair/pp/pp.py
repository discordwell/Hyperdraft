import sys,os,time,contextlib,io; sys.path.insert(0,os.getcwd())
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
from src.ai.core.fork import fork
from src.ai.core.uncollected import uncollected
m=table({"board":["Llanowar Elves","Mountain","Promising Vein","Forest"],"hand":["Shock"]},{"board":["Badgermole Cub"]},active="you")
print(sys.implementation.name)
for r in range(6):
    t=time.time()
    for _ in range(100): g=fork(m.game)
    print("fork ms",round((time.time()-t)*10,2))
