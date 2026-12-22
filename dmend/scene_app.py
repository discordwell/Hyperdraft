"""The server, with hand-made positions of Depths for the seeds 9101 to 9103."""
import sys
sys.path.insert(0, '~/wt/depths')
from src.cards.depths.fleets import CARDS
from src.engine import depths_core as C
from src.table.games import depths as D

def put(s, side, boats, seen=()):
    for name, depth in boats:
        b = s.put(side, CARDS[name], depth)
        b.fresh = False
        if name in seen: b.found = b.known = True

def hand(s, me, names):
    s.sides[me].hand = [C.Held(f"{'ab'[me]}9{i}", CARDS[n]) for i, n in enumerate(names)]

def named(s, side, name): return next(b for b in s.of(side) if b.card.name == name)

def ram(s, me):
    foe = 1 - me
    put(s, me, [("Listening Post", 2), ("Snorkel Boat", 3), ("Rubber Decoy", 1)])
    named(s, me, "Listening Post").damage = 2
    s.flagship(me).damage, s.flagship(me).found, s.flagship(me).loaded = 21, True, True
    s.flagship(me).depth = 3
    put(s, foe, [("Hammerhead", 1)], seen=("Hammerhead",))
    s.flagship(foe).depth = 3
    hand(s, me, ["Heavy Torpedo", "Stalker"]); hand(s, foe, [])
    s.sides[foe].library = s.sides[foe].library[:3]
    s.sides[foe].torpedoes = s.sides[foe].sonar = 0

def drag(s, me):
    foe = 1 - me
    put(s, me, [("Jammer Boat", 3), ("Stalker", 1), ("Hammerhead", 2)])
    put(s, foe, [("Wolf Cub", 0), ("Pack Leader", 1), ("Echo Repeater", 2), ("Sea Scout", 2)], seen=("Wolf Cub", "Pack Leader"))
    named(s, foe, "Pack Leader").damage = 3
    s.flagship(me).found = True
    hand(s, me, ["Heavy Torpedo", "Stalker", "Snorkel Boat"])

SCENES = {9101: ram, 9102: drag}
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
        if make is ram:
            C.do(s, C.Move("end"))
            C.do(s, C.Move("fire", named(s, 1 - setup.you, "Hammerhead").id, (s.flagship(setup.you).id,)))
    return dealt
D.Depths.deal = scene
from src.server.main import socket_app
