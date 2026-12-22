import sys,time; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from src.table.games import _mtg_board as B
from src.table.match import *
m = table({"board": ["Sunspine Lynx","Llanowar Elves","Bear Cub","Hired Claw","Sentinel of the Nameless City"]+["Mountain"]*6}, {"board": ["Badgermole Cub","Bear Cub","Hired Claw","Llanowar Elves","Sentinel of the Nameless City"]+["Island"]*5})
t=time.time(); b=m.board(); print('board',time.time()-t, len(b['combat']['could']))
t=time.time(); c=B._could(m.game, m.game.turn_manager.active_player, None); print('could',time.time()-t)
