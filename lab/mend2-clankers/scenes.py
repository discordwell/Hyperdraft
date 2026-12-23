"""The worktree's server, where matches with seeds 9001.. begin in the middle: python scenes.py <port>  (cwd: the worktree)."""
import sys
sys.path.insert(0, '.')
import uvicorn
from src.engine import clankers_core as C
from src.table.games import clankers as T

deal = T.Clankers.deal

def stand(s, i, chassis, *parts, dmg=0, ready=True):
    r = C.Robot(C.new_id(s), C.card(chassis)); r.fresh = False; r.dmg = dmg; r.ready = ready
    r.parts = [C.Piece(C.new_id(s), C.card(p)) for p in parts]; s.seats[i].floor.append(r); return r

def give(s, i, *names):
    for n in names:
        x = C.new_id(s); s.names[x] = C.card(n); s.seats[i].hand.append(x)

def machine(s, i, n): s.seats[i].machines.append(C.Piece(C.new_id(s), C.card(n)))

def clean(s, turn, active, mine, theirs, me):
    for x in s.seats: x.hand.clear(); x.floor.clear()
    s.turn, s.active, s.phase, s.asks = turn, active, 'main', []
    s.seats[me].life, s.seats[1 - me].life = mine, theirs
    s.seats[active].compute = 8

def swing(s, me):
    clean(s, 9 + me, me, 30, 20, me)
    stand(s, me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun', ready=False); stand(s, me, 'Foundryman')
    stand(s, 1 - me, 'Loop Engine', 'Heuristic Lance', dmg=6); stand(s, 1 - me, 'Bulwark Frame'); give(s, me, 'Big Swing', 'Hammer-On'); give(s, 1 - me, 'Scrap Salvo')

def swung(s, me):  # the other side has it in hand, and you are at 11
    clean(s, 8 + me, 1 - me, 11, 20, me); s.turn = 9 + (1 - me)
    stand(s, 1 - me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun', ready=False); stand(s, me, 'Loop Engine', 'Heuristic Lance', dmg=6); give(s, 1 - me, 'Big Swing'); s.seats[1 - me].compute = 4

def block(s, me):
    them = 1 - me
    clean(s, 9 + them, them, 19, 6, me)
    a = stand(s, them, 'Counterweight Walker', 'Riot Mortar', ready=False); b = stand(s, them, 'Containment Sergeant', 'Riot Baton', ready=False)
    stand(s, them, 'Bastion Frame', 'Riot Mortar'); stand(s, them, 'Embankment'); stand(s, them, 'Vault Chassis', dmg=3)
    machine(s, them, 'Workshop Sprinkler')
    stand(s, me, 'Tinkerling'); stand(s, me, 'Affection-Bot', 'Joybuzzer'); stand(s, me, 'Joyful Walker', ready=False)
    give(s, me, 'Swarm Surge', 'Scout Drone'); give(s, them, 'Embankment')
    s.sent = [a.id, b.id]; s.phase = 'block'; s.seats[them].compute = 1

def sprinkler(s, me):
    clean(s, 9 + me, me, 20, 14, me)
    stand(s, me, 'Hum-Swarm Alpha'); stand(s, me, 'Tinkerling', 'Joybuzzer'); stand(s, me, 'Tinkerling', 'Affection Module'); stand(s, me, 'Tinkerling'); stand(s, me, 'Crowd Marcher')
    stand(s, 1 - me, 'Bastion Frame'); stand(s, 1 - me, 'Embankment', 'Riot Mortar'); machine(s, 1 - me, 'Workshop Sprinkler')
    give(s, me, 'Swarm Surge'); give(s, 1 - me, 'Embankment')

SCENES = {9001: swing, 9002: block, 9003: sprinkler, 9004: swung}

def dealt(self, setup):
    d = deal(self, setup)
    if setup.seed in SCENES:
        C.do(d.game.state, ('keep',)); C.do(d.game.state, ('keep',)); SCENES[setup.seed](d.game.state, setup.you); d.game.state.log = []
    return d
T.Clankers.deal = dealt
if __name__ == '__main__':
    from src.server.main import socket_app
    uvicorn.run(socket_app, host='127.0.0.1', port=int(sys.argv[1]), log_level='warning')
