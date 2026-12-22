from core import *
def boat(name, t, p, h, s=0, floor=CRUSH, top=0, keys=(), on=None, aura=None, aim="", v=0):
    o = dict(on or {}); 
    if v: o["value"] = v
    return Card(name, BOAT, t, s, p, h, floor, top, frozenset(keys), aim, o, aura)
def order(name, t, s, aim, f, keys=()): return Card(name, ORDER, t, s, aim=aim, on={"play": f}, keys=frozenset(keys))
def standing(name, t, s, on=None, keys=(), aura=None, aim="", v=0): return Card(name, STANDING, t, s, aim=aim, keys=frozenset(keys), on=dict(on or {}, value=v), aura=aura)
F = lambda b: 1 - b.side
# ---- neutral
Sweep = order("Periscope Sweep", 0, 1, "dark", lambda sea, me, x: (sea.find(sea.boats[x]), sea.draw(me)))
Chart = order("Chart Plot", 1, 1, "", lambda sea, me, x: sea.draw(me, 2))
Charge = order("Depth Charge", 2, 0, "seen", lambda sea, me, x: sea.hurt(sea.boats[x], 4))
Repair = order("Damage Control", 1, 0, "mend", lambda sea, me, x: sea.fix(x, 5))
Supply = order("Resupply Run", 0, 1, "", lambda sea, me, x: sea.gain(me, t=2))
Cutter = boat("Coast Cutter", 2, 2, 4, floor=0)
# ---- wolfpack
Cub = boat("Wolf Cub", 1, 1, 2, floor=2, keys=["pack"])
Scout = boat("Sea Scout", 1, 1, 1, floor=2, aim="dark", on={"launch": lambda sea, b, x: x and sea.find(sea.boats[x])})
Runner = boat("Pack Runner", 2, 2, 2, floor=1, keys=["quick"])
Raider = Card("Coastal Raider", BOAT, 2, 0, 2, 3, 2, 0, frozenset(["shallow"]))
Seven = boat("Old Campaigner", 3, 3, 3, floor=2, on={"fire": lambda sea, b, t: sea.gain(b.side, t=1)}, v=1)
Leader = boat("Pack Leader", 3, 2, 4, floor=2, aura=lambda sea, b, src: 1 if sea.boats[src].depth == b.depth else 0, v=1)
Echo = boat("Echo Repeater", 2, 2, 3, floor=2, keys=["echo"], v=1)
Ace = boat("The Ace", 4, 4, 3, s=1, floor=2, on={"kill": lambda sea, b: sea.reload(b)}, v=1.5)
Hammer = boat("Hammerhead", 4, 5, 3, floor=2, keys=["ram"])
Long = boat("Long Hunter", 5, 4, 6, floor=3, on={"hitflag": lambda sea, b: sea.draw(b.side)}, v=1)
def reload_all(sea, b, x):
    for o in sea.mine(b.side):
        if o is not b: sea.reload(o)
Admiral = boat("Wolf Admiral", 6, 4, 5, s=1, floor=2, on={"launch": reload_all})
def quiet(sea, me, x): sea.sides[me].free = 1
Salvo = order("Saturation Strike", 2, 0, "", quiet)
Dock = order("Reload at Dock", 1, 0, "spent", lambda sea, me, x: sea.reload(sea.boats[x]))
Doctrine = standing("Wolfpack Doctrine", 4, 0, keys=["allpack"], v=2)
# ---- silent
Post = boat("Listening Post", 0, 0, 3, s=1, floor=2, keys=["nofire"], on={"start": lambda sea, b: sea.gain(b.side, s=1)}, v=1.5)
Stalker = boat("Stalker", 2, 2, 2, floor=3, keys=["silent"])
Snorkel = boat("Snorkel Boat", 2, 2, 2, floor=2, keys=["ambush"])
Whisper = boat("Diesel Whisper", 2, 2, 3, s=1, floor=3, on={"found": lambda sea, b: sea.draw(b.side, 2)}, v=.8)
def decoy(sea, b): sea.gain(F(b), s=-2); sea.sink(b)
Decoy = boat("Rubber Decoy", 1, 0, 1, floor=4, keys=["nofire"], on={"found": decoy}, v=.6)
Phantom = boat("Phantom", 5, 5, 4, s=2, floor=3, keys=["silent", "homing"])
Night = boat("Night Hunter", 3, 3, 3, s=1, floor=3, keys=["slip"], v=.8)
Below = order("Whisper Below", 0, 1, "own", lambda sea, me, x: (sea.hide(sea.boats[x], True), sea.boats[x].depth < sea.boats[x].card.floor and sea.space(me, sea.boats[x].depth + 1) and sea.shift_depth(sea.boats[x], 1)))
def layer(sea, me, d): sea.layers = sea.layers | {d}; sea.relight()
Layer = standing("Cold Layer", 1, 2, on={"play": layer}, aim="depth")
Jammer = boat("Jammer Boat", 2, 1, 4, floor=3, keys=["jam"], v=.8)
Burst = order("Sonar Burst", 0, 2, "", lambda sea, me, x: sea.gain(1 - me, s=-4))
def black(sea, me):
    n = sum(1 for b in sea.mine(me) if not sea.seen(b)); sea.hurt_flag(1 - me, n, "card")
Black = standing("Black Sea Doctrine", 4, 0, on={"end": black}, v=3)
Brief = order("Operational Brief", 1, 1, "", lambda sea, me, x: sea.draw(me, sum(1 for b in sea.mine(me) if not sea.seen(b))))
Mine = Card("Magnetic Mine", MINE, 1, 1, on={"mine": lambda sea, m, b: sea.hurt(b, 4)})
def dusk(sea, me, x): sea.shift -= 1; sea.relight()
Dusk = order("Nightfall", 1, 2, "", dusk)
# ---- carrier
DRONE = Card("Drone", BOAT, 0, 0, 1, 1, 0, 0, frozenset(["token", "quick", "drone"]))
def drone(sea, side, n=1):
    for _ in range(n): sea.put(DRONE, side, 0)
def scan(sea, b):
    d = [o for o in sea.mine(F(b)) if not sea.seen(o)]
    if d: sea.find(min(d, key=lambda o: o.depth))
Recon = boat("Recon Drone", 1, 1, 1, floor=0, on={"start": scan}, keys=["drone"], v=1)
Frigate = boat("Escort Frigate", 2, 1, 5, floor=0, keys=["escort"])
Light = boat("Light Carrier", 3, 1, 4, floor=0, on={"start": lambda sea, b: drone(sea, b.side)}, v=2)
Fleet = boat("Fleet Carrier", 5, 2, 6, floor=0, on={"launch": lambda sea, b, x: drone(sea, b.side, 3)}, aura=lambda sea, b, src: 1 if 'drone' in b.card.keys else 0, v=2)
Bomber = boat("Patrol Bomber", 2, 2, 2, floor=0, keys=["homing"])
Killer = boat("Hunter-Killer", 4, 3, 5, floor=0, on={"finds": lambda sea, o, b: sea.hurt(b, 2)}, v=1.5)
Crash = boat("Crash Boat", 1, 4, 1, floor=0, keys=["oneshot"])
Shell = order("Star Shell", 0, 1, "depth", lambda sea, me, d: (setattr(sea, "flares", sea.flares | {(d, me)}), sea.relight()))
def dawn(sea, me, x): sea.shift += 1; sea.relight()
Dawn = order("Dawn Sortie", 2, 1, "", dawn)
Wing = standing("Air Wing", 3, 0, on={}, keys=["wing"], v=2)
Boss = boat("Fleet Admiral", 7, 3, 8, floor=0, aura=lambda sea, b, src: sea.light if "drone" in b.card.keys else 0, v=3)
Swarm = order("Drone Swarm", 3, 0, "", lambda sea, me, x: drone(sea, me, 3))
Ditch = order("Ditching Run", 1, 0, "own+seen", lambda sea, me, x: (sea.sink(sea.boats[x[0]]), sea.hurt(sea.boats[x[1]], 4) if x[1] in sea.boats else None))
# ---- deep
Probe = boat("Pressure Probe", 1, 1, 2, on={"dive": lambda sea, b: sea.gain(b.side, t=1)}, v=.8)
Mite = boat("Bathyscaphe Mite", 1, 0, 4, keys=["nofire", "tether"])
Lurker = boat("Deep Lurker", 2, 1, 3, keys=["pressure"])
def salv(sea, b):
    w = sea.sides[b.side].wreck
    if b.depth == CRUSH and w and len(sea.sides[b.side].hand) < 10: sea.sides[b.side].hand.append(w.pop())
Diver = boat("Salvage Diver", 2, 2, 3, on={"dive": salv}, v=.8)
Vet = boat("Pressure Hull Veteran", 3, 2, 5, on={"dive": lambda sea, b: sea.draw(b.side)}, v=1)
Vector = boat("Shadow Vector", 4, 4, 4, on={"rise": lambda sea, b: sea.reload(b)}, v=1.5)
Demon = boat("Black Demon", 6, 6, 5, s=1, on={"dive": lambda sea, b: sea.hurt_flag(F(b), 3, "card")}, v=2)
Triton = boat("Triton", 7, 8, 8, keys=["homing"])
CDoc = standing("Crush-Depth Doctrine", 3, 0, on={"anydive": lambda sea, b: sea.hurt_flag(F(b), 1, "card")}, v=2)
Twin = standing("Twin Screws", 2, 1, keys=["twice"], v=1)
def divall(sea, me, x):
    for b in sea.mine(me):
        if b.id in sea.boats and b.card.kind == BOAT and b.depth < b.card.floor and sea.space(me, b.depth + 1): sea.shift_depth(b, 1)
DiveO = order("Dive Order", 0, 1, "", divall)
def blast(sea, me, d):
    for b in sea.mine(1 - me):
        if b.depth == d: sea.hurt(b, 3)
Pattern = order("Deep Charge", 2, 1, "depth", blast)
PMine = Card("Pressure Mine", MINE, 1, 1, on={"mine": lambda sea, m, b: sea.hurt(b, 4)})
Imp = order("Implosion", 3, 0, "crush", lambda sea, me, x: (lambda n: (sea.sink(sea.boats[x]), sea.hurt_flag(1 - me, n, "card")))(sea.boats[x].left))
def blow(sea, me, x):
    b = sea.boats[x]
    if sea.space(me, 0): b.depth = 0; sea.enter(b)
    if x in sea.boats: sea.reload(b)
Blow = order("Emergency Blow", 1, 0, "own", blow)
d = lambda **k: k
def deck(*xs):
    out = []
    for c, n in xs: out += [c] * n
    return out
DECKS = {
 "wolf": deck((Cub,3),(Scout,3),(Runner,2),(Raider,2),(Seven,2),(Leader,2),(Echo,2),(Ace,2),(Hammer,2),(Long,1),(Admiral,1),(Salvo,2),(Dock,2),(Doctrine,2),(Sweep,1),(Chart,1)),
 "silent": deck((Post,2),(Stalker,3),(Snorkel,3),(Whisper,2),(Decoy,2),(Phantom,2),(Night,2),(Below,2),(Layer,1),(Jammer,2),(Burst,1),(Black,2),(Brief,2),(Mine,1),(Dusk,1),(Sweep,1),(Charge,1)),
 "carrier": deck((Recon,3),(Frigate,3),(Light,3),(Fleet,2),(Bomber,3),(Killer,2),(Crash,2),(Shell,2),(Dawn,1),(Wing,2),(Boss,1),(Swarm,2),(Ditch,1),(Charge,1),(Chart,2)),
 "deep": deck((Probe,3),(Mite,2),(Lurker,2),(Diver,2),(Vet,3),(Vector,2),(Demon,2),(Triton,2),(CDoc,2),(Twin,1),(DiveO,2),(Pattern,2),(PMine,1),(Imp,1),(Blow,1),(Supply,1),(Charge,1)),
}
for k, x in DECKS.items():
    if len(x) != 30: print(k, len(x))
