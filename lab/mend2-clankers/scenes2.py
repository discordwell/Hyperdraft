"""More matches that begin in the middle: python scenes2.py <port> (cwd: the worktree)."""
import sys, importlib.util, os
sys.path.insert(0, '.')
spec = importlib.util.spec_from_file_location('scenes', os.path.expanduser('~/lab/mend2-clankers/scenes.py')); A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
C, stand, give, clean, SCENES = A.C, A.stand, A.give, A.clean, A.SCENES

def last(s, me):  # your attack ends it
    clean(s, 9 + me, me, 24, 6, me)
    stand(s, me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun'); stand(s, me, 'Foundryman'); stand(s, 1 - me, 'Loop Engine', dmg=2)
    give(s, me, 'Hammer-On'); give(s, 1 - me, 'Scrap Salvo')
def lost(s, me):  # theirs ends it
    clean(s, 8 + me, 1 - me, 5, 20, me); s.turn = 9 + (1 - me)
    stand(s, 1 - me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun'); stand(s, 1 - me, 'Foundryman'); give(s, 1 - me, 'Hammer-On'); s.seats[1 - me].compute = 1
def hands(s, me):  # each manner of going at one: ram, saw, lance, buzz
    clean(s, 9 + me, me, 30, 30, me)
    stand(s, me, 'Foundryman'); stand(s, me, 'Counterweight Walker', 'Riot Baton'); stand(s, me, 'Loop Engine', 'Heuristic Lance'); stand(s, me, 'Affection-Bot', 'Joybuzzer'); stand(s, me, 'Tinkerling', 'BUZZSAW MK-III')
    give(s, me, 'Hammer-On'); give(s, 1 - me, 'Scrap Salvo')
def weld(s, me):
    clean(s, 9 + me, me, 30, 20, me)
    stand(s, me, 'Smelter Frame', 'Anvil Drone'); stand(s, me, 'Foundryman'); stand(s, 1 - me, 'Loop Engine', dmg=2)
    give(s, me, 'Modular Railgun', 'Tungsten Carapace', 'Foundryman', 'Hammer-On', 'Sacrificial Plating'); give(s, 1 - me, 'Scrap Salvo')
def tools(s, me):
    clean(s, 9 + me, me, 30, 20, me); s.seats[me].compute = 12
    stand(s, me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun', ready=False); stand(s, me, 'Foundryman'); stand(s, 1 - me, 'Loop Engine', 'Heuristic Lance'); stand(s, 1 - me, 'Bulwark Frame', 'Riot Mortar')
    give(s, me, 'Garbage Collector', 'Reroute Power', 'Diagnostic Sweep', 'Burnout Protocol', 'Containment Recall'); give(s, 1 - me, 'Scrap Salvo')
def cards(s, me):  # what cards throw: a program at one, at all, a mortar at the workshop
    clean(s, 9 + me, me, 30, 20, me); s.seats[me].compute = 12; s.seats[me].programs = 3
    stand(s, me, 'Bulwark Frame', 'Riot Mortar'); stand(s, me, 'Foundryman'); stand(s, 1 - me, 'Loop Engine', 'Heuristic Lance'); stand(s, 1 - me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun'); stand(s, 1 - me, 'Foundryman')
    give(s, me, 'Scrap Salvo', 'Subroutine Cascade', 'Hammer-On'); give(s, 1 - me, 'Scrap Salvo')
def machines(s, me):
    clean(s, 9 + me, me, 30, 20, me); s.seats[me].compute = 12
    stand(s, me, 'Foundryman'); stand(s, me, 'Affection-Bot', 'Joybuzzer'); A.machine(s, 1 - me, 'Workshop Sprinkler')
    give(s, me, 'Mass-Production Line', 'Compounding Buttress'); give(s, 1 - me, 'Scrap Salvo')
def hammer(s, me):
    clean(s, 9 + me, me, 30, 20, me); s.seats[me].compute = 12
    stand(s, me, 'Smelter Frame', 'Anvil Drone', 'Apex Coilgun', dmg=1); stand(s, 1 - me, 'Foundryman'); give(s, me, 'Hammer-On'); give(s, 1 - me, 'Scrap Salvo')
SCENES.update({9012: hammer, 9011: machines, 9010: cards, 9009: tools, 9005: last, 9006: lost, 9007: hands, 9008: weld})
if __name__ == '__main__':
    from src.server.main import socket_app
    A.uvicorn.run(socket_app, host='127.0.0.1', port=int(sys.argv[1]), log_level='warning')
