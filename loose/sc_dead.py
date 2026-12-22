import sys; sys.path.insert(0,'.')
from tests.clankers.test_guest import *
from src.ai.clankers import bot as B
import time
def position():
    s = floor(16, "bulwark", "bulwark")
    s.seats[1].compute, s.seats[1].life, s.seats[0].life = 9, 6, 22
    stand(s, 0, "Embankment"), stand(s, 0, "Embankment"), stand(s, 0, "Bastion Frame", "Reactive Shielding")
    stand(s, 0, "Counterweight Walker", "Riot Mortar", "Coolant Cradle", "Vault Bracer", "Containment Lining").ready = False
    stand(s, 1, "Containment Sergeant"), stand(s, 1, "Embankment")
    stand(s, 1, "Mortar Lieutenant", "Riot Mortar").dmg = 4
    for name in ("Containment Lining", "Bunker Cradle", "Sentinel Crane", "Reactive Shielding", "Repair Subroutine", "Riot Mortar"):
        give(s, 1, name)
    return s
for seed in (1,2,3):
    s=position(); t=time.time(); ls=GAME.lines(ClankersGame(s),"p2","bulwark",1.0,seed); print(seed,len(ls),'lines',round(time.time()-t,2),'s')
    for line in ls:
        g=ClankersGame(C.clone(s))
        for m in line: HAND.apply(g,m)
        a=[m.id for m in line]
        turn_by_first_lines(g.state,g)
        x=g.state
        if x.phase!='over': C.do(x,('end',)); r='alive' if x.phase!='over' else 'DEAD'
        else: r=f'over already, winner {x.winner} {x.cause}'
        print('  ',r,a, [m.label for m in line][:3])
