"""The server, with hands-made positions of Depths for the seeds from 9000 on."""
import sys
sys.path.insert(0, '~/wt/depths')
from src.cards.depths.fleets import CARDS
from src.engine import depths_core as C
from src.table.games import depths as D

def put(s, side, boats, seen=(), fresh=False):
    for i, (name, depth) in enumerate(boats):
        b = s.put(side, CARDS[name], depth)
        b.fresh = fresh
        if name in seen: b.found = b.known = True
    return s

def hand(s, me, names):
    s.sides[me].hand = [C.Held(f"{'ab'[me]}9{i}", CARDS[n]) for i, n in enumerate(names)]

def crush(s, me):
    s.shift = 2; s.relight()
    s.boats[C.FLAG_IDS[1 - me]].depth = 4; s.boats[C.FLAG_IDS[1 - me]].damage = 20
    put(s, 1 - me, [("Triton", 4), ("Black Demon", 4), ("Pressure Probe", 4), ("Deep Lurker", 4), ("Shadow Vector", 3), ("Pressure Hull Veteran", 3)], seen=("Triton", "Black Demon"))
    s.boats[C.FLAG_IDS[1 - me]].found = True
    put(s, me, [("Drone", 0), ("Escort Frigate", 0), ("Fleet Carrier", 0), ("Patrol Bomber", 0), ("Light Carrier", 0), ("Drone", 0)])
    hand(s, me, ["Drone Swarm", "Light Carrier", "Hunter-Killer", "Chart Plot", "Dawn Sortie", "Star Shell", "Crash Boat", "Fleet Carrier", "Ditching Run"])

def post(s, me):
    put(s, 1 - me, [("Listening Post", 3), ("Stalker", 2), ("Phantom", 3)], seen=("Listening Post", "Stalker"))
    put(s, me, [("Hammerhead", 2), ("Pack Runner", 2), ("Wolf Cub", 1)])
    s.boats[C.FLAG_IDS[me]].found = True
    hand(s, me, ["Pack Leader", "The Ace", "Quick Reload", "Saturation Strike"])

def guard(s, me):
    """Their turn begins with a shot at my Flagship: it is mine to answer."""
    put(s, me, [("Hammerhead", 2), ("Wolf Cub", 3), ("Pack Leader", 2), ("Echo Repeater", 3)])
    put(s, 1 - me, [("Hammerhead", 1), ("Night Hunter", 2)], seen=("Hammerhead",))
    s.boats[C.FLAG_IDS[me]].found = True
    s.sides[me].torpedoes = 4
    hand(s, me, ["Pack Leader", "The Ace", "Quick Reload", "Saturation Strike", "Wolfpack Doctrine"])

def jam(s, me):
    put(s, 1 - me, [("Listening Post", 0), ("Jammer Boat", 2), ("Phantom", 3), ("Stalker", 3)], seen=("Listening Post",))
    put(s, me, [("Drone", 0), ("Light Carrier", 0), ("Patrol Bomber", 0)])
    s.boats[C.FLAG_IDS[1 - me]].found = True
    hand(s, me, ["Patrol Bomber", "Recon Drone", "Jammer Boat", "Listening Post", "Crush-Depth Doctrine"])

def dark(s, me):
    put(s, me, [("Phantom", 3), ("Stalker", 2), ("Night Hunter", 2)])
    put(s, 1 - me, [("Echo Repeater", 1), ("Wolf Cub", 2), ("Pack Runner", 2)])
    s.boats[C.FLAG_IDS[1 - me]].found = True
    hand(s, me, ["Jammer Boat", "Listening Post", "Stalker"])

SCENES = {9005: dark, 9004: jam, 9001: crush, 9002: post, 9003: guard}
deal = D.Depths.deal
def scene(self, setup):
    dealt = deal(self, setup)
    make = SCENES.get(setup.seed)
    if make:
        s = dealt.game.sea
        if s.active != setup.you: C.do(s, C.Move("end"))
        for x in s.sides: x.torpedoes = x.sonar = 6
        make(s, setup.you)
        s.relight()
        if make is guard:
            C.do(s, C.Move("end"))
    return dealt
D.Depths.deal = scene
from src.server.main import socket_app
