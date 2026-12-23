"""A server on which a Finance match starts in a set street, by its seed. Test only."""
import os, sys
PORT = int(sys.argv[1])
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{PORT}"
sys.path.insert(0, os.getcwd())
from src.engine import finance_core as C
import src.cards.finance.floor
K = C.CARDS
real = C.new_floor
#        rate tape, capital you/foe, cash, your floor (name, debt, spent), hand, their floor
SCENES = {
    # polish-11: 200 the pump and the coin; 202 full street of the critic (six of theirs, three of them come, one of mine); 204 six v six, 206 eight v eight, 208 nine who fight, 210 one block
    200: ([1, 3, 2, 0], 38, 39, 3, [("Charging Bull", 0), ("Whale", 3)], ["Umbrella", "Dove", "Merger", "Fox", "Bailout"], [("Day Trader", 1), ("Lemming", 0)]),
    202: ([1, 0, 1, 1], 35, 38, 4, [("Bull Calf", 2), ("Groundhog", 1)], ["Umbrella", "Unicorn", "Bailout"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Magpie", 0)]),
    204: ([1, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0)]),
    212: ([1, 0, 1, 1], 35, 38, 0, [("Groundhog", 1)], ["Merger", "Bailout", "Umbrella", "Unicorn", "Bailout"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Bull Calf", 2), ("Night Owl", 2), ("Hawk", 0)]),
    214: ([1, 1, 2, 0], 24, 26, 0, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0)]),
    216: ([1, 1, 2, 0], 24, 26, 0, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0), ("Unicorn", 8), ("Pike", 1)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0), ("Cockroach", 0), ("Loan Shark", 2)]),
    206: ([1, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 1), ("Whale", 4), ("Hawk", 0), ("Bull Calf", 2), ("Groundhog", 0), ("Unicorn", 8), ("Pike", 1)], ["Umbrella", "Unicorn"], [("Magpie", 1), ("Hyena", 0), ("Zombie Company", 5), ("Vulture", 0), ("Night Owl", 2), ("Elephant", 0), ("Cockroach", 0), ("Loan Shark", 2)]),
    110: ([1, 3, 2, 0], 38, 39, 9, [("Bull Calf", 4), ("Fox", 0)], ["Merger", "Umbrella", "Dove"], [("Day Trader", 1), ("Lemming", 0)]),
    112: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2)], ["Dove"], [("Fox", 1), ("Hawk", 0)]),
    114: ([0, 1, 2, 0], 24, 26, 9, [("Charging Bull", 1), ("Fox", 1), ("Dove", 2), ("Hawk", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Loan Shark", 2), ("Elephant", 0)]),
    131: ([1, 1, 2, 0], 24, 26, 4, [("Elephant", 0), ("Charging Bull", 1), ("Hawk", 0)], ["Umbrella"], [("Fox", 1), ("Dove", 0), ("Grizzly", 0)], ["Hot Tip", "Dove"]),
    133: ([1, 1, 2, 0], 24, 26, 1, [("Elephant", 0)], [], [("Fox", 1), ("Lemming", 0)], ["Hot Tip", "Dove"]),
    120: ([0, 1, 2, 0], 24, 26, 9, [("Bull Calf", 2), ("Golden Calf", 0), ("Dove", 1)], ["Merger", "Bailout", "Unicorn", "Umbrella"], [("Cockroach", 0)]),
    116: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2)], ["Dove"], []),
    118: ([1, 1, 2, 0], 24, 26, 9, [("Fox", 1), ("Dove", 2), ("Stag", 0), ("Hawk", 0), ("Bull Calf", 1), ("Whale", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Loan Shark", 2), ("Elephant", 0), ("Grizzly", 0), ("Lemming", 0)]),
    60: ([1, 1, 2, 0], 24, 26, 9, [("Charging Bull", 0), ("Fox", 1), ("Hawk", 0), ("Elephant", 2)], ["Whale", "Dove", "Foreclose", "Umbrella"], [("Loan Shark", 3), ("Lemming", 0)]),
    64: ([2, 3, 0, 1], 9, 7, 3, [("Charging Bull", 2), ("Hawk", 1)], ["Dove", "Day Trader"], []),
    66: ([3, 0, 1, 2], 6, 20, 3, [("Dove", 3)], ["Fox"], [("Grizzly", 0), ("Crocodile", 0), ("Hawk", 0)]),
    68: ([0, 2, 1, 1], 24, 26, 7, [("Loan Shark", 0), ("Whale", 0)], ["Elephant", "Dove", "Stock Split", "Piggy Bank", "Riptide"], [("Fox", 0)]),
    72: ([1, 1, 2, 0], 24, 26, 10, [("Fox", 0), ("Dove", 1), ("Whale", 1)], ["Umbrella", "Trust Fund", "Riptide", "Rate Hike", "Merger"], [("Hawk", 1), ("Grizzly", 0)]),
    74: ([1, 1, 2, 0], 24, 26, 12, [("Fox", 3), ("Dove", 1), ("Whale", 1)], ["Stock Split", "Bailout", "Buyout", "Crash", "Poison Pill"], [("Hawk", 1), ("Lemming", 0)]),
    76: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Whale", 0)], ["Dove", "Short Sale"], [("Grizzly", 1), ("Crocodile", 0), ("Hawk", 0)]),
    80: ([1, 1, 2, 0], 9, 20, 9, [("Bull Calf", 24)], ["Dove"], [("Vulture", 2), ("Hedgehog", 0)]),
    82: ([1, 1, 2, 0], 9, 25, 9, [("Bull Calf", 24)], ["Dove"], [("Vulture", 2), ("Hedgehog", 0)]),
    84: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0), ("Whale", 0)], ["Estate Sale", "Umbrella", "Forced Sale", "Riptide"]),
    88: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Elephant", 0)], ["Dividend", "Hot Tip"], [("Hawk", 0), ("Whale", 0)], ["Umbrella", "Rocket Boots", "Estate Sale"]),
    86: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0), ("Whale", 0)], ["Audit", "Foreclose", "Short Sale", "Rate Hike"]),
    # the Crash: 140 theirs, with a Vulture who eats (as the critic had it); 142 mine, with mine who eat; 144 both sides full; 146 Black Swan; 148 a fight with a Vulture looking on
    140: ([0, 3, 1, 0], 21, 5, 3, [("Bull Calf", 5, 4), ("Bear Cub", 1), ("Dove", 0), ("Groundhog", 1)], ["Umbrella"], [("Vulture", 2, 5), ("Lemming", 0)], ["Crash"]),
    142: ([0, 1, 1, 0], 24, 26, 9, [("Vulture", 1, 3), ("Hyena", 1, 2), ("Cockroach", 0), ("Lemming", 0)], ["Crash", "Umbrella"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Cockroach", 0), ("Grizzly", 0)]),
    144: ([0, 1, 1, 0], 24, 26, 9, [("Vulture", 1, 3), ("Fox", 1), ("Dove", 1), ("Hawk", 0), ("Lemming", 0), ("Lemming", 0), ("Cockroach", 0), ("Groundhog", 1)], ["Crash"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Cockroach", 0), ("Grizzly", 0), ("Lemming", 0), ("Vulture", 0, 2), ("Magpie", 1)]),
    146: ([0, 1, 1, 0], 24, 26, 9, [("Fox", 0), ("Dove", 1)], ["Black Swan"], [("Fox", 2), ("Hawk", 1), ("Day Trader", 1), ("Vulture", 0)]),
    148: ([0, 1, 1, 0], 24, 26, 9, [("Day Trader", 1), ("Lemming", 0), ("Vulture", 0)], ["Dove"], [("Fox", 1), ("Hawk", 0), ("Vulture", 0)]),
    78: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0)], ["Whale", "Whale"]),
}
ATTACK = {212: ['Magpie', 'Night Owl', 'Bull Calf'], 214: ['Magpie', 'Hyena', 'Zombie Company', 'Vulture', 'Night Owl', 'Elephant'], 216: ['Magpie', 'Hyena', 'Zombie Company', 'Vulture', 'Night Owl', 'Elephant', 'Cockroach', 'Loan Shark']}   # they come: the match begins with your blocks
def scene(seed, decks, first=None):
    if seed not in SCENES: return real(seed, decks, first)
    tape, mine, theirs, cash, floor, hand, foes, *more = SCENES[seed]
    f = real(seed, decks, 0); f.phase, f.turn, f.day = "main", 11, 5
    f.tape[5:9] = tape
    def row(i, names):
        for n, (name, debt, *grown) in enumerate(names):
            p = C.Piece(f"s{i}c{60+n}", K[name], i, i); p.new = False; p.debt = debt; f.seats[i].floor.append(p)
            if grown: p.attack += grown[0]; p.health += grown[0]
    f.seats[0].capital, f.seats[1].capital = mine, theirs
    f.seats[0].cash = f.seats[0].cash_most = cash
    f.seats[1].cash_most = 6
    row(0, floor); row(1, foes)
    f.seats[0].hand = [(f"s0c{80+n}", K[x]) for n, x in enumerate(hand)]
    if more: f.seats[1].hand = [(f"s1c{80+n}", K[x]) for n, x in enumerate(more[0])]; f.seats[1].cash_most = 8
    if seed in ATTACK: f.active, f.phase, f.sent = 1, 'block', [next(p.id for p in f.seats[1].floor if p.card.name == n) for n in ATTACK[seed]]; [setattr(p, 'spent', True) for p in f.seats[1].floor if p.id in f.sent]
    return f
C.new_floor = scene
import src.ai.finance.registry
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = scene
import time, json
from src.table.match import Match
SLOW = float(os.environ.get("SLOW", 5)); THINK = float(os.environ.get("THINK", 1500)) / 1000 * SLOW
# who blocks whom, by name, and after how long a thought (as the slowed page has it)
BLOCKS = {148: [("Fox", "Day Trader"), ("Hawk", "Lemming")], 110: [("Day Trader", "Bull Calf")], 112: [("Fox", "Fox")], 114: [("Fox", "Charging Bull"), ("Hawk", "Fox")], 118: [("Fox", "Bull Calf"), ("Hawk", "Fox"), ("Loan Shark", "Stag"), ("Elephant", "Dove")]}
real_step = Match.foe_step
PLAYS = {140: "Crash"}   # what they play first in their turn
def foe_step(self):
    f = getattr(self.now, "game", None); seed = self.setup.seed
    if self.now.mover in self.bots and f is not None and getattr(f, "phase", "") == "main" and seed in PLAYS:
        want = {cid for cid, card in f.seats[f.active].hand if card.name == PLAYS[seed]}
        m = next((m for m in self.now.moves if not m.disabled_reason and json.loads(m.id)[0] == "play" and json.loads(m.id)[1] in want), None)
        if m is not None:
            with self._hand_on: self._take(m)
            return True
    if self.now.mover in self.bots and f is not None and getattr(f, "phase", "") == "block" and seed in SCENES:
        first = not f.blocks; time.sleep(THINK if first else 0.02)
        want = BLOCKS.get(seed)
        if want is not None:
            name = lambda i: f.find(i).card.name
            done = {(name(b), name(a)) for a, b in f.blocks.items()}
            for b, a in want:
                if (b, a) in done: continue
                m = next((m for m in self.now.moves if not m.disabled_reason and json.loads(m.id)[0] == "block" and (name(json.loads(m.id)[1]), name(json.loads(m.id)[2])) == (b, a)), None)
                if m is not None:
                    with self._hand_on: self._take(m)
                    return True
            m = next(m for m in self.now.moves if json.loads(m.id)[0] == "done")
            with self._hand_on: self._take(m)
            return True
    return real_step(self)
Match.foe_step = foe_step
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=PORT, log_level="warning")
