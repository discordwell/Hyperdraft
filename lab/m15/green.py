import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import table, do
m=table({"board":["Forest"]*6,"hand":["Fecund Greenshell"],"library":["Promising Vein"]*8},{"board":["Llanowar Elves"]})
do(m,"Cast Fecund"); b=m.board(); print(b['ask'], b['cards'][b['ask']['about']]['name'])
