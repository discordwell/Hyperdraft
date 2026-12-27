import sys; sys.path.insert(0,'~/wt/mend2-depths')
from tests.table.test_depths import sea
from src.engine import depths_core as C
from src.table.games.depths import board
from src.ai.depths.port import DepthsGame
for shift in (-2,-1,0,1,2):
    for turn in range(1,30,1):
        s=sea({}, {}); s.turn=turn; s.shift=shift; s.relight()
        b=board(DepthsGame(s),'p1'); said=b['light_sinks_in']; was=s.light; r=s.round; n=None
        t=s.copy()
        for k in range(60):
            C.do(t,C.Move('end'))
            if t.winner is not None: break
            if t.light!=was: n=t.round-r; break
        if n!=said: print('shift',shift,'round',r,'light',was,'said',said,'comes',n)
