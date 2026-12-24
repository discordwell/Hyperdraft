import sys,time,random; sys.path.insert(0,'.')
from src.ai.depths.port import PORT,new_game
from src.ai.depths.think import *
from src.ai.depths.bot import LEVELS
from src.cards.depths.fleets import FLEETS
from src.engine import depths_core as C
for seed,(a,b) in enumerate([("wolfpack","deep"),("carrier","silent"),("deep","carrier")]):
    s=C.new_sea((FLEETS[a],FLEETS[b]),seed)
    while s.winner is None and s.turn<5: do(s,quick_move(s))
    for part in (0,None):
        t=time.time()
        late=(lambda:True) if part==0 else (lambda:False)
        if part is None: break
        line=Thinker(s.active,LEVELS["hard"].effort,random.Random(1)).turn(s.copy(),late,late)
        print(seed,s.turn,s.active,[m.kind+":"+str(m.source) for m in line],round(time.time()-t,2))
        print(quick_move(s))
