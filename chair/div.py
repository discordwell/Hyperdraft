import sys,os; sys.path.insert(0,os.getcwd())
from tests.table.mtg_table import *
from tests.table.test_mtg import _all_block
match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]}, bot=lambda: Passer())
match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
do(match, "Attack them with Sentinel"); do(match, "Declare the attack")
print(match.ask(), match.board()["ask"]["kind"])
print(match.rules.lines(match.game, match.you, "golgari_midrange_netdeck", 3.0, 1))
