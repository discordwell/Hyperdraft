from core import *
K = lambda *a: frozenset(a)
def boat(name, t, p, h, s=0, floor=CRUSH, top=0, keys=(), on=None, aura=None, aim=""):
    return Card(name, BOAT, t, s, p, h, floor, top, frozenset(keys), aim, on or {}, aura)
def order(name, t, s, aim, f): return Card(name, ORDER, t, s, aim=aim, on={"play": f})
def hit(n): return lambda sea, me, x: sea.hurt(sea.boats[x], n)
def g(t=0, s=0): return lambda sea, me, x: sea.gain(me, t, s)
def dr(n): return lambda sea, me, x: sea.draw(me, n)
def look(sea, me, x): sea.find(sea.boats[x])
Sweep = order("Periscope Sweep", 0, 1, "dark", lambda sea, me, x: (look(sea, me, x), sea.draw(me)))
Torp = order("Deep Charge", 2, 1, "seen", hit(4))
Rep = order("Chart Plot", 1, 1, "", dr(2))
Cutter = boat("Cutter", 2, 1, 4, floor=0, keys=["escort"])
shared = [Sweep]*2 + [Torp]*2 + [Rep]*2
wolf = [boat("Cub",1,1,1,floor=2,keys=["pack"])]*4+[boat("Raider",2,3,1,floor=1)]*3+[boat("Runner",2,2,3,floor=2)]*4+[boat("Leader",3,3,3,floor=2,keys=["pack"])]*4+[boat("Hammer",4,5,3,floor=2,keys=["ram"])]*3+[boat("Long",5,4,6,floor=3,keys=["pack"])]*3+[Cutter]*3
silent = [boat("Post",0,0,3,s=1,floor=2,keys=["nofire"],on={"start":lambda sea,b: sea.gain(b.side,0,1),"value":1.5})]*3+[boat("Stalker",2,2,2,floor=3,keys=["silent"])]*4+[boat("Snorkel",2,2,1,floor=2,keys=["ambush"])]*4+[boat("Uclass",3,3,3,floor=3,keys=["silent"])]*4+[boat("Door",4,3,4,s=1,floor=3,keys=["silent","ambush"])]*3+[boat("Phantom",5,5,4,s=1,floor=3,keys=["silent","homing"])]*3+[Cutter]*3
def drone(sea, side):
    sea.put(DRONE, side, 0)
DRONE = Card("Drone", BOAT, 0, 0, 1, 1, 0, 0, K("token"))
carrier = [boat("Recon",1,1,1,floor=0,aim="dark",on={"launch":lambda sea,b,x: x and sea.find(sea.boats[x])})]*4+[boat("Light Carrier",3,1,4,floor=0,on={"start":lambda sea,b: drone(sea,b.side),"value":2})]*4+[boat("Fleet Carrier",5,2,8,floor=0,on={"start":lambda sea,b: (drone(sea,b.side),drone(sea,b.side)),"value":4})]*3+[boat("Bomber",2,2,1,floor=0,keys=["homing"])]*4+[boat("Cruiser",4,4,4,floor=0,keys=["homing"])]*3+[boat("Frigate",2,1,4,floor=0,keys=["escort"])]*3+[order("Swarm",3,0,"",lambda sea,me,x:[drone(sea,me) for _ in range(3)])]*3
deep = [boat("Probe",1,1,2,on={"dive":lambda sea,b: sea.gain(b.side,0,1)})]*3+[boat("Lurker",2,0,3,keys=["pressure"])]*4+[boat("Vet",3,3,4)]*4+[boat("Vector",4,4,4,on={"dive":lambda sea,b: sea.hurt_flag(1-b.side,2,"card")})]*4+[boat("Demon",6,6,5,s=1,on={"dive":lambda sea,b: sea.hurt_flag(1-b.side,3,"card")})]*3+[boat("Triton",7,8,8,keys=["homing"])]*2+[Cutter]*4
DECKS = {"wolf": wolf+shared, "silent": silent+shared, "carrier": carrier+shared, "deep": deep+shared}
for k, d in DECKS.items():
    print(k, len(d)) if len(d) != 30 else None
