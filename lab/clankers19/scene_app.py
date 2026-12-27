"""The server, with hand-made positions of Clankers for the seeds 15001 on. TREE= another worktree."""
import sys, os
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.engine import clankers_core as C
from src.table.games import clankers as K

def stand(s, i, chassis, *parts, dmg=0, tired=False):
    r = C.Robot(C.new_id(s), C.card(chassis)); r.fresh = False; r.dmg = dmg; r.ready = not tired
    r.parts = [C.Piece(C.new_id(s), C.card(p)) for p in parts]; s.seats[i].floor.append(r); return r
def give(s, i, *names):
    for n in names:
        x = C.new_id(s); s.names[x] = C.card(n); s.seats[i].hand.append(x)
def wall(s, i, hurt=4):
    for k, (c, *p) in enumerate([("Embankment",), ("Bastion Frame",), ("Containment Sergeant", "Riot Baton"), ("Embankment",), ("Vault Chassis", "Riot Mortar"), ("Mortar Lieutenant", "Riot Mortar"), ("Embankment",), ("Counterweight Walker",), ("Bastion Frame",), ("Containment Sergeant",)]):
        stand(s, i, c, *p, dmg=1 if k in (1, 3, 7, 8)[:hurt] else 0)
def crowd(s, i, n=8, walker=True):
    for k in range(n): stand(s, i, "Tinkerling")
    if walker: stand(s, i, "Joyful Walker"); stand(s, i, "Hum-Swarm Alpha")
def end10(s, me): wall(s, me); stand(s, 1 - me, "Joyful Walker"); s.seats[1 - me].life = 30
def endwin(s, me):
    for c, d in (("Embankment", 0), ("Counterweight Walker", 2), ("Bastion Frame", 0), ("Embankment", 0), ("Containment Sergeant", 0)): stand(s, me, c, dmg=d)
    stand(s, 1 - me, "Joyful Walker"); s.seats[1 - me].life = 4
def win10(s, me): wall(s, me); stand(s, 1 - me, "Joyful Walker"); s.seats[1 - me].life = 8
def theirs(s, me): wall(s, 1 - me); stand(s, me, "Joyful Walker"); s.seats[me].life = 30
def cascade(s, me):
    stand(s, me, "Loop Engine"); give(s, me, "Subroutine Cascade", "Scrap Salvo"); crowd(s, 1 - me)
def cascadewall(s, me): stand(s, me, "Loop Engine"); give(s, me, "Subroutine Cascade"); wall(s, 1 - me)
def rinse(s, me): stand(s, me, "Embankment", dmg=3); stand(s, me, "Containment Sergeant"); give(s, me, "Repair Subroutine"); crowd(s, 1 - me)
def spray(s, me):
    crowd(s, me, 9); stand(s, 1 - me, "Embankment"); x = s.seats[1 - me]
    x.machines.append(C.Piece(C.new_id(s), C.card("Workshop Sprinkler"))); x.life = 30
def dear(s, me):
    stand(s, me, "Subroutine Core"); give(s, me, "Heuristic Loop", "Scrap Salvo", "Subroutine Cascade", "Logic Lance", "Bulwark Frame"); s.seats[me].compute = 9
    stand(s, 1 - me, "Vault Chassis", tired=False); stand(s, 1 - me, "Mortar Lieutenant", "Stunner Arm", tired=True); stand(s, 1 - me, "Embankment"); stand(s, 1 - me, "Embankment")
def small(s, me): stand(s, me, "Embankment"); stand(s, me, "Embankment"); stand(s, 1 - me, "Joyful Walker"); s.seats[1 - me].life = 30
SCENES = {15009: dear, 15010: small, 15001: end10, 15002: endwin, 15003: theirs, 15004: cascade, 15005: cascadewall, 15006: rinse, 15007: spray, 15008: win10}
deal = K.Clankers.deal
def scene(self, setup):
    dealt = deal(self, setup); make = SCENES.get(setup.seed)
    if make:
        s, me = dealt.game.state, setup.you
        C.do(s, ("keep",)); C.do(s, ("keep",))
        for x in s.seats: x.hand.clear(); x.floor.clear()
        s.turn, s.active = (9 if me == 0 else 10), me; s.seats[me].compute = 5; s.seats[me].life = 30
        make(s, me)
    return dealt
K.Clankers.deal = scene
from src.server.main import socket_app
