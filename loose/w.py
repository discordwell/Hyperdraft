import sys; sys.path.insert(0,'.')
from tests.table.test_minecraft_play import *
m=skin_comes(); w=m.game.world
x=C.raise_token(w,ME,"Whispering Wraith","lane0"); x.fresh=False
print([(a.id,a.kind,a.label,a.disabled_reason) for a in PORT.legal(m.game,PORT.decision(m.game)) if 'Wraith' in a.label])
print(w.seats[FOE].hand, w.grid[1])
