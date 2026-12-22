import sys,io,contextlib; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
m=table({"board":["Sentinel of the Nameless City","Llanowar Elves","Forest","Overgrown Tomb",("Forest",{"tapped":True})],"hand":["Bitter Triumph","Qarsi Revenant"],"graveyard":["Shoot the Sheriff"]},{"life":7,"board":["Badgermole Cub","Formidable Speaker","Unholy Annex // Ritual Chamber" if "Unholy Annex // Ritual Chamber" in ALL_CARDS else "Forest"],"hand":["Forest"]*3})
do(m,"Attack them with Sentinel")
print(m.rules.tell(m.board()))
from src.table import telling
print(telling.listed(m.legal())[:3000])
