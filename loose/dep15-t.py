import sys; sys.path.insert(0,'.'); sys.path.insert(0,'tests/table')
from test_depths import *
s = sea({"Pressure Probe": MID, "Wolf Cub": PERISCOPE})
drone = s.put(1, CARDS["Drone"], MID, "drone")
drone.found, drone.fresh, drone.extra, s.boats["f0"].found = True, False, 0, True
C.do(s, Move("end"))
print([(m.kind,m.source,m.targets) for m in C.moves(s) if m.kind=="fire"], s.power(drone), CARDS["Drone"].power)
C.do(s, next(m for m in C.moves(s) if m.kind == "fire" and m.targets == ("f0",)))
print(s.shot, s.shot_reach(MID), [(m.kind,m.source) for m in C.moves(s)], s.sides[1].hand)
