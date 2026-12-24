import sys,itertools; sys.path.insert(0,'~/lab/scp-15'); sys.argv=['x','new','0','0']
from late import *
from src.ai.scp.port import HAND
s = standing("nightshift", "serpent", 13, (0, 3), (6, 4), ("mold knife lattice drill", "sato oracle press"), ("intake", "helix cross"),("broadcast", "sprint"), {1: ("moon", 2, 9, "lattice* desk"), 2: ("curfew", 2, 9, "labyrinth")})
s.cells[1].heat = s.need(s.cells[1].card, 1) - 2
bot=Bot(SEATS[0],"hard",random.Random(2),tries=600); bot.clock=itertools.count(0,100).__next__
print(s.acts, s.need(s.cells[1].card,1), s.cells[1].heat)
while s.turn==13:
    if s.to_move()[0]==0:
        st=bot.rng.getstate(); left=B.choices(s); m,v=B.think(s,0,bot.rng,bot.budget,bot.clock,thief={**B.quick.THIEF,"store":bot.budget.store},among=left); bot.rng.setstate(st)
        print(' | '.join(f"{x:.3f} {HAND.action(s,y).label}" for x,y in v[:6])); mv=bot.move(s); print('->',HAND.action(s,mv).label)
    else: mv=("leave",) if ("leave",) in s.moves() else s.moves()[-1]
    s.do(mv)
