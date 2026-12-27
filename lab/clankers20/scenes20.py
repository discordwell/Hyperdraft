"""More positions, seeds 19001 on (`scene_app.py` has 15001 to 15010)."""
import scene_app as A
from src.engine import clankers_core as C
stand, give, crowd, wall = A.stand, A.give, A.crowd, A.wall
PARTS = ("Sacrificial Plating", "Lugnut Cradle", "Anvil Drone", "Forge-Cannon", "Buzzsaw Arm", "Sacrificial Plating", "Tungsten Carapace", "Foundryman", "Big Swing", "Modular Railgun", "Apex Coilgun", "Heavy Assembly")
def full(n):
    def f(s, me):
        give(s, me, *PARTS[:n]); s.seats[me].compute = 6
        stand(s, 1 - me, "Subroutine Core", "Heuristic Lance"); stand(s, 1 - me, "Loop Engine"); stand(s, me, "Smelter Frame")
    return f
def quick(s, me):  # match 1f80520fc6fc4378, turn 4: a Quickforge Drudge across, five of mine sent
    for c, *p in (("Subroutine Core", "Heuristic Lance"), ("Loop Engine",), ("Heuristic Sentry",)): stand(s, me, c, *p)
    for c, *p in (("Quickforge Drudge",), ("Tinkerling",), ("Crowd Marcher", "Tickle-Saw"), ("Tinkerling",)): stand(s, 1 - me, c, *p)
    give(s, me, "Heuristic Loop", "Reroute Power", "Diagnostic Sweep", "Scrap Salvo", "Subroutine Cascade", "Garbage Collector"); s.seats[me].life = 15; s.seats[1 - me].life = 14
def slow(s, me):
    quick(s, me); s.seats[1 - me].floor.pop(0)
def progs(s, me):  # Ethos's three programs in the first hand
    stand(s, me, "Subroutine Core"); give(s, me, "Heuristic Loop", "Reroute Power", "Diagnostic Sweep", "Subroutine Cascade", "Scrap Salvo", "Garbage Collector")
    stand(s, 1 - me, "Joyful Walker"); stand(s, 1 - me, "Tinkerling")
def progs2(s, me): 
    stand(s, me, "Embankment", dmg=2); give(s, me, "Repair Subroutine", "Burnout Protocol", "Containment Recall", "Big Swing", "Forge Stoke", "Hammer-On", "Swarm Surge", "Joybomb")
    stand(s, 1 - me, "Joyful Walker", "Tickle-Saw")
def cond(s, me): give(s, me, "Affection-Bot", "Hum-Swarm Alpha", "Linked Crawler", "Smelter Frame", "Riot Baton", "Subroutine Core", "Quickforge Drudge"); stand(s, me, "Affection-Bot"); stand(s, me, "Hum-Swarm Alpha"); s.seats[me].compute = 7
def free(s, me):
    stand(s, me, "Salvager-7"); stand(s, me, "Smelter Frame", "Anvil Drone", "Sacrificial Plating"); stand(s, 1 - me, "Joyful Walker"); give(s, me, "Forge-Cannon", "Buzzsaw Arm", "Scout Drone", "Foundryman", "Big Swing")
    s.yard += [C.Piece(C.new_id(s), C.card(x)) for x in ("Riot Mortar", "Tickle-Saw", "Tungsten Carapace")]; s.seats[me].compute = 1
def dear(s, me):
    free(s, me); s.seats[me].floor.pop(0)
def machines(s, me):
    for i in (0, 1): s.seats[i].machines += [C.Piece(C.new_id(s), C.card(x)) for x in (("Mass-Production Line", "Compounding Buttress") if i == me else ("Workshop Sprinkler", "Containment Baffle"))]
    s.seats[1].machines and None; give(s, me, "Mass-Production Line", "Compounding Buttress", "Containment Baffle", "Workshop Sprinkler", "Sentinel Crane"); stand(s, me, "Heavy Assembly", "Anvil Drone", "Sacrificial Plating", "Reactor Shell", "Scout Drone"); stand(s, 1 - me, "Sentinel Crane")
def outer(body, *parts):
    def f(s, me):
        for i in (0, 1): stand(s, i, body, *parts); stand(s, i, "Tinkerling"); stand(s, i, body, *parts)
        s.seats[me].compute = 4; s.seats[me].life = 35; s.seats[1 - me].life = 37; give(s, me, "Affection-Bot", "Hum-Swarm Alpha", "Mass-Production Line")
    return f
A.SCENES.update({19040: outer("Hum-Swarm Alpha", "Scout Drone", "Joybuzzer"), 19041: outer("Heavy Assembly", "Anvil Drone", "Scout Drone", "Tickle-Saw"), 19042: outer("Joyful Walker", "Tickle-Saw", "Scout Drone"), 19031: machines, 19012: free, 19013: dear, 19001: full(7), 19002: full(8), 19003: full(10), 19004: full(12), 19010: quick, 19011: slow, 19020: progs, 19021: progs2, 19030: cond})
socket_app = A.socket_app
A.SCENES.pop(19031, None)
def machs(mine, theirs, me_, foe_):
    def f(s, me):
        for i, ms in ((me, mine), (1 - me, theirs)): s.seats[i].machines += [C.Piece(C.new_id(s), C.card(x)) for x in ms]
        for i, rs in ((me, me_), (1 - me, foe_)):
            for c, *p in rs: stand(s, i, c, *p)
        give(s, me, "Mass-Production Line", "Compounding Buttress", "Containment Baffle", "Workshop Sprinkler")
    return f
BIG = [("Heavy Assembly", "Anvil Drone", "Forge-Cannon"), ("Bastion Frame", "Riot Mortar", "Reactive Shielding", "Anvil Drone"), ("Tungsten Walker", "Modular Railgun"), ("Embankment", "Riot Baton"), ("Vault Chassis", "Riot Mortar")]
SMALL = [("Tinkerling",)] * 5 + [("Joyful Walker", "Tickle-Saw"), ("Hum-Swarm Alpha",), ("Crowd Marcher",), ("Skitterswarm",), ("Tinkerling",)]
A.SCENES.update({20001: machs(("Containment Baffle", "Workshop Sprinkler", "Workshop Sprinkler"), ("Mass-Production Line", "Compounding Buttress"), BIG, SMALL),
                 20002: machs(("Mass-Production Line", "Mass-Production Line"), ("Containment Baffle", "Workshop Sprinkler"), SMALL, BIG[:3]),
                 20003: machs(("Compounding Buttress",), ("Workshop Sprinkler", "Containment Baffle", "Workshop Sprinkler"), BIG[:3], BIG),
                 20004: machs(("Mass-Production Line",), ("Mass-Production Line",), SMALL[:4], SMALL * 2)})
