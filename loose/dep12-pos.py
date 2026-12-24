import sys, random
sys.path.insert(0,'.')
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.engine.depths_core import Held, Move
from src.ai.depths import think as T
from src.ai.depths.judge import JUDGE, chance
def start():
    s=C.new_sea((FLEETS['carrier'],FLEETS['deep']),3)
    s.sides[0].hand=[Held(f"a9{i}",CARDS[n]) for i,n in enumerate(["Periscope Sweep","Dawn Sortie","Drone Swarm","Hunter-Killer","Escort Frigate"])]
    return s
def v(s,*ms):
    a=s.copy()
    for m in ms: C.do(a,m)
    return round(T.value(a,0),3)
s=start()
R=Move("rise","f0",depth=1); SW=Move("play","a90",("f1",)); DS=Move("play","a91"); SWARM=Move("play","a92"); DV=Move("dive","f0",depth=3)
print("stay",v(s),"rise",v(s,R),"dive",v(s,DV))
print("dawn",v(s,DS),"rise,dawn",v(s,R,DS),"rise,surface?")
print("all stay",v(s,SW,DS,SWARM),"all rise",v(s,R,SW,DS,SWARM))
for light in (1,2):
    for d in range(4):
        a=s.copy(); a.shift=light; a.relight(); a.boats['f0'].depth=d; a.boats['f0'].known=True
        print("light",light,"flag at",d,"seen" if a.seen(a.boats['f0']) else "dark",v(a))
