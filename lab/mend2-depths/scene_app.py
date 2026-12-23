"""The server, with hand-made positions of Depths for the seeds 9201 to 9205."""
import sys
sys.path.insert(0, '~/wt/mend2-depths')
from src.cards.depths.fleets import CARDS
from src.engine import depths_core as C
from src.table.games import depths as D

def put(s, side, boats):
    for name, depth, *how in boats:
        b = s.put(side, CARDS[name], depth)
        b.fresh = 'fresh' in how
        b.loaded = 'spent' not in how
        if 'seen' in how: b.found = b.known = True

def hand(s, me, names):
    s.sides[me].hand = [C.Held(f"{'ab'[me]}9{i}", CARDS[n]) for i, n in enumerate(names)]

def named(s, side, name): return next(b for b in s.of(side) if b.card.name == name)

def surface(s, me):
    foe = 1 - me
    put(s, me, [("Drone", 0), ("Drone", 0, 'fresh'), ("Escort Frigate", 0, 'fresh'), ("Patrol Bomber", 0, 'spent'), ("Light Carrier", 0)])
    put(s, foe, [("Wolf Cub", 0, 'seen'), ("Pack Leader", 1, 'seen'), ("Echo Repeater", 2)])
    hand(s, me, ["Drone Swarm", "Escort Frigate", "Star Shell", "Ditching Run"])

def deep(s, me):
    foe = 1 - me
    put(s, me, [("Black Demon", 4, 'fresh'), ("Triton", 4), ("Shadow Vector", 2, 'fresh'), ("Deep Lurker", 2), ("Pressure Probe", 1, 'fresh'), ("Bathyscaphe", 3, 'spent')])
    put(s, foe, [("Wolf Cub", 0, 'seen'), ("Pack Leader", 3, 'seen'), ("Echo Repeater", 2)])
    s.flagship(me).depth = 3
    s.flagship(foe).found = True
    hand(s, me, ["Dive Order", "Twin Screws", "Shadow Vector"])

def nobody(s, me):
    foe = 1 - me
    put(s, me, [("Triton", 3), ("Shadow Vector", 2, 'fresh')])
    put(s, foe, [("Echo Repeater", 2)])
    hand(s, me, ["Dive Order", "Twin Screws", "Shadow Vector"])

def guard(s, me):
    foe = 1 - me
    put(s, me, [("Escort Frigate", 0), ("Escort Frigate", 0, 'fresh'), ("Drone", 0, 'fresh')])
    put(s, foe, [("Hammerhead", 1, 'seen')])
    s.flagship(me).found = True
    hand(s, me, ["Star Shell"]); hand(s, foe, [])
    s.sides[foe].torpedoes = s.sides[foe].sonar = 0

def swarm(s, me):
    foe = 1 - me
    put(s, me, [("Escort Frigate", 0, 'fresh'), ("Light Carrier", 0)])
    put(s, foe, [("Pack Leader", 1, 'seen'), ("Echo Repeater", 2)])
    s.flagship(foe).found = True
    hand(s, me, ["Drone Swarm", "Recon Drone", "Fleet Carrier", "Ditching Run"])

def big(s, me):
    foe = 1 - me
    put(s, me, [("Black Demon", 2), ("Triton", 3), ("Deep Lurker", 1), ("Pressure Probe", 1)])
    put(s, foe, [("Pack Leader", 2, 'seen', 'spent'), ("Wolf Cub", 1, 'seen', 'spent'), ("Hammerhead", 3, 'seen', 'spent')])
    s.flagship(me).depth = 3
    s.flagship(foe).found = True
    hand(s, me, ["Dive Order", "Twin Screws", "Shadow Vector"]); hand(s, foe, ["Hammerhead"])

def guarded(s, me):
    foe = 1 - me
    put(s, me, [("Black Demon", 2), ("Triton", 3)])
    put(s, foe, [("Pack Leader", 2, 'seen'), ("Hammerhead", 2, 'seen')])
    s.flagship(me).depth = 3
    s.flagship(foe).found = True
    hand(s, me, ["Dive Order", "Twin Screws"]); hand(s, foe, [])

def last(s, me):
    foe = 1 - me
    put(s, me, [("Black Demon", 2)])
    f = s.flagship(foe)
    f.found = True; f.depth = 2; f.damage = f.card.hull - 2; f.loaded = False
    s.flagship(me).loaded = False
    hand(s, me, ["Dive Order"]); hand(s, foe, [])

def charges(s, me):
    foe = 1 - me
    put(s, me, [("Escort Frigate", 0), ("Escort Frigate", 0)])
    put(s, foe, [("Pack Leader", 2, 'seen'), ("Hammerhead", 1, 'seen')])
    hand(s, me, ["Charge Pattern", "Star Shell", "Hunter-Killer"])

def given(s, me):
    foe = 1 - me
    put(s, me, [("Escort Frigate", 0), ("Drone", 0)])
    put(s, foe, [("Hammerhead", 1), ("Pack Leader", 2)])
    s.flagship(me).found = True; s.flagship(me).depth = 1
    hand(s, me, ["Star Shell"]); hand(s, foe, [])
    s.sides[foe].torpedoes = s.sides[foe].sonar = 0

def loads(s, me):
    foe = 1 - me
    put(s, me, [("Triton", 0, 'spent'), ("Shadow Vector", 2)])
    put(s, foe, [("Pack Leader", 1, 'seen')])
    hand(s, me, ["Emergency Blow", "Dive Order"])

SCENES = {9211: loads, 9210: given, 9206: big, 9207: guarded, 9208: last, 9209: charges, 9205: swarm, 9201: surface, 9202: deep, 9203: nobody, 9204: guard}
deal = D.Depths.deal
def scene(self, setup):
    dealt = deal(self, setup)
    make = SCENES.get(setup.seed)
    if make:
        s = dealt.game.sea
        if s.active != setup.you: C.do(s, C.Move("end"))
        for x in s.sides: x.torpedoes = x.sonar = 6
        make(s, setup.you)
        s._gather_auras(); s.relight()
        if make is guard:
            C.do(s, C.Move("end"))
            C.do(s, C.Move("fire", named(s, 1 - setup.you, "Hammerhead").id, (s.flagship(setup.you).id,)))
    return dealt
D.Depths.deal = scene
from src.server.main import socket_app
