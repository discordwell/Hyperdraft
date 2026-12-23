"""The server, with hand-made positions of Depths for the seeds 9801 on: round 8, the signs."""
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
        if 'known' in how: b.known = True
        for h in how:
            if isinstance(h, int): b.damage = h

def hand(s, me, names): s.sides[me].hand = [C.Held(f"{'ab'[me]}9{i}", CARDS[n]) for i, n in enumerate(names)]
def poor(s, foe): s.sides[foe].torpedoes = s.sides[foe].sonar = 0; hand(s, foe, [])

def depths(s, me):  # what hangs on the depth
    put(s, me, [("Pack Leader", 2), ("Deep Lurker", 1), ("Snorkel Boat", 0)]); put(s, 1 - me, [("Listening Post", 1, 'known'), ("Triton", 3)])
    s.flagship(me).depth = 3; hand(s, me, ["Coastal Raider", "Chart Plot", "Snorkel Boat", "Sea Scout", "Hammerhead"]); poor(s, 1 - me)
def asked(s, me):  # their turn: they fire, two of mine can step in
    put(s, me, [("Wolf Cub", 1), ("Hammerhead", 2)]); put(s, 1 - me, [("Long Hunter", 0, 'seen'), ("Stalker", 2)])
    s.flagship(me).depth = 3; s.flagship(me).found = True; s.flagship(me).loaded = False; s.flagship(1 - me).depth = 4; s.flagship(1 - me).loaded = False; hand(s, me, ["Sea Scout", "Coastal Raider"]); s.sides[1 - me].hand = []
def dark(s, me):  # their turn: a Stalker fires and stays dark
    put(s, me, [("Wolf Cub", 1), ("Hammerhead", 2)]); put(s, 1 - me, [("Stalker", 0)])
    s.flagship(me).depth = 3; s.flagship(me).found = True; s.flagship(me).loaded = False; s.flagship(1 - me).depth = 4; s.flagship(1 - me).loaded = False; hand(s, me, ["Sea Scout"]); s.sides[1 - me].hand = []
    s.sides[1 - me].sonar = 9
    s.cold = ((0, 1 - me),)
def signs(s, me):  # everything one can meet
    put(s, me, [("Wolf Cub", 1, 'spent'), ("Hammerhead", 2, 2), ("Pack Runner", 2, 'fresh'), ("Coastal Raider", 0, 'fresh'), ("Magnetic Mine", 3)])
    put(s, 1 - me, [("Night Hunter", 1, 'seen'), ("Triton", 4), ("Stalker", 3, 'known'), ("Phantom", 2), ("Light Carrier", 0, 3)])
    s.flagship(me).depth = 3; s.flagship(me).damage = 6; s.flagship(me).found = True; s.flagship(1 - me).damage = 11; s.sides[me].unanswerable = True
    s.sides[me].standing = [C.Held('a80', CARDS['Wolfpack Doctrine'])]; s.sides[1 - me].standing = [C.Held('b80', CARDS['Black Sea Doctrine'])]
    s.cold = ((2, 1 - me), (3, me)); s.flares = ((4, me),)
    hand(s, me, ["Coastal Raider", "Sea Scout", "Periscope Sweep", "Saturation Strike"]); s.sides[me].wreck = [C.Held('a81', CARDS['Sea Scout'])]
SCENES = {9801: depths, 9802: asked, 9803: dark, 9804: signs}
deal = D.Depths.deal
def scene(self, setup):
    dealt = deal(self, setup)
    make = SCENES.get(setup.seed)
    if make:
        s = dealt.game.sea
        if s.active != setup.you: C.do(s, C.Move("end"))
        for x in s.sides: x.torpedoes = x.sonar = 9
        make(s, setup.you)
        s._gather_auras(); s.relight()
        if make in (asked, dark):
            s.active = 1 - setup.you
            for b in s.boats.values(): b.fresh = False
    return dealt
D.Depths.deal = scene
from src.ai.depths import bot as B
turn = B.Bot._turn
def forced(self, sea):
    """In 9802 and 9803 it fires at the Flagship with its first boat."""
    me = self.thinker.seat
    if sea.turn < 5:
        shots = [m for m in C.moves(sea) if m.kind == 'fire' and sea.boats[m.targets[0]].is_flag]
        silent = [m for m in shots if m.dark]
        if any(b.card.name == 'Long Hunter' for b in sea.boats.values()): silent, shots = [], [m for m in shots if m.source != '' and sea.boats[m.source].card.name == 'Long Hunter']
        if (silent or shots) and any(b.card.name in ('Long Hunter', 'Stalker') and b.side == me and b.loaded for b in sea.boats.values()): return [(silent or shots)[0]]
    return turn(self, sea)
B.Bot._turn = forced
if __name__ != '__main__':
    from src.server.main import socket_app
