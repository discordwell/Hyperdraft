import sys; sys.path[:0]=['~/wt/mtg-design','~/wt/mtg-design/tests/table']
from mtg_table import *
import mtg_table as M
def run(you,foe,*does):
    m=M.table(you,foe); n=len(m.steps)
    print('==', [x.label for x in m.moves()][:12] if hasattr(m,'moves') else '')
    for w in does:
        M.do(m,w)
    for s in m.steps[n:]: print('   ',s.label)
    return m
run({"board":["Plains"]*3+["Llanowar Elves"],"hand":["Pinnacle Starcage"]},{"board":["Hired Claw","Hired Claw","Sunspine Lynx"]},"Cast Pinnacle Starcage")
run({"board":["Plains"]*4,"hand":["Beza, the Bounding Spring"],"life":9},{"board":["Mountain"]*5+["Hired Claw","Hired Claw"],"hand":["Shock"]*3},"Cast Beza")
run({"board":["Plains"]*6+["Elixir"],"hand":[],"graveyard":["Get Lost"]*5+["Plains"]*3},{},"Activate Elixir")
