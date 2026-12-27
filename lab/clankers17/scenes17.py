"""More positions, seeds 17001 on (`scene_app.py` has 15001 to 15010)."""
import scene_app as A
from src.engine import clankers_core as C
stand, give, crowd, wall = A.stand, A.give, A.crowd, A.wall
def attacked(s, me, hitters, life):
    s.active, s.turn = 1 - me, (9 if 1 - me == 0 else 10); s.seats[me].life = life
    for r in hitters: C.do(s, ("send", r.id))
    C.do(s, ("fight",))
def lost(s, me):   # they attack with four, and I am short
    h = [stand(s, 1 - me, "Subroutine Core", "Logic Lance"), stand(s, 1 - me, "Loop Engine", "Joybuzzer", "Joybuzzer"), stand(s, 1 - me, "Bulwark Frame"), stand(s, 1 - me, "Tungsten Walker", "Riot Mortar")]
    stand(s, 1 - me, "Embankment", "Riot Mortar")
    for c, *p in (("Hum-Swarm Alpha",), ("Tinkerling",), ("Affection-Bot", "Containment Lattice"), ("Crowd Marcher", "Tickle-Saw", )): stand(s, me, c, *p)
    give(s, me, "Affection-Bot", "Swarm Surge", "Joybomb"); attacked(s, me, h, 17)
def surge(s, me):  # Swarm Surge after a fight: all of mine are tired
    for c, *p in (("Hum-Swarm Alpha", "Tickle-Saw"), ("Tinkerling",), ("Tinkerling",), ("Affection-Bot", "Joybuzzer"), ("Crowd Marcher",), ("Linked Crawler",), ("Magenta Buzzer",)): stand(s, me, c, *p, tired=True)
    for c in ("Bulwark Frame", "Subroutine Core", "Loop Engine", "Heuristic Sentry"): stand(s, 1 - me, c)
    give(s, me, "Swarm Surge", "Joybomb", "Affection-Bot", "Tinkerling"); s.fought = True; s.seats[me].compute = 7
def bomb(s, me):
    surge(s, me); s.fought = False
    for r in s.seats[me].floor: r.ready = True
def burnout(s, me):
    for c, *p in (("Counterweight Walker", "Riot Mortar", "Containment Lining"), ("Bastion Frame", "Riot Baton"), ("Embankment",)): stand(s, me, c, *p)
    for c, *p in (("Heavy Assembly", "Forge-Cannon", "Tungsten Carapace"), ("Foundryman", "Buzzsaw Arm"), ("Smelter Frame", "Modular Railgun", "Sacrificial Plating"), ("Carbon-Steel Drudge",)): stand(s, 1 - me, c, *p)
    give(s, me, "Burnout Protocol", "Repair Subroutine", "Containment Recall"); s.seats[me].compute = 9
def swing(s, me):
    stand(s, me, "Heavy Assembly", "Forge-Cannon", "Apex Coilgun", "Anvil Drone"); give(s, me, "Big Swing", "Hammer-On"); s.seats[me].compute = 8
    stand(s, 1 - me, "Tinkerling"); stand(s, 1 - me, "Hum-Swarm Alpha"); s.seats[1 - me].life = 13
def recur(s, me):  # Cascade that runs twice
    stand(s, me, "Recursive Sentinel"); stand(s, me, "Subroutine Core"); stand(s, me, "Subroutine Core", "Heuristic Lance"); give(s, me, "Subroutine Cascade", "Diagnostic Sweep"); crowd(s, 1 - me); s.seats[me].compute = 6
def blockers(s, me):  # I attack with five, they stand in the way with several
    for c in ("Hum-Swarm Alpha", "Crowd Marcher", "Magenta Buzzer", "Joyful Walker", "Quickforge Drudge"): stand(s, me, c)
    for c in ("Bulwark Frame", "Subroutine Core", "Loop Engine", "Recursive Sentinel"): stand(s, 1 - me, c)
def fifteen(s, me):
    crowd(s, me, 12); stand(s, me, "Crowd Marcher", "Tickle-Saw")
    for c in ("Bulwark Frame", "Subroutine Core", "Loop Engine", "Recursive Sentinel", "Heuristic Sentry", "Subroutine Core"): stand(s, 1 - me, c)
def edge(s, me):
    lost(s, me)
def theirsurge(s, me):  # they have Swarm Surge and all it needs
    surge(s, 1 - me); s.fought = False
    for r in s.seats[1 - me].floor: r.ready = True
    s.seats[me].floor.clear(); stand(s, me, "Bulwark Frame"); stand(s, me, "Subroutine Core"); s.seats[me].life = 90; s.seats[1 - me].hand = s.seats[1 - me].hand[:1]
A.SCENES.update({17001: lost, 17002: surge, 17003: bomb, 17004: burnout, 17005: swing, 17006: recur, 17007: blockers, 17008: fifteen, 17009: theirsurge})
socket_app = A.socket_app
