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
    60: ([1, 1, 2, 0], 24, 26, 9, [("Charging Bull", 0), ("Fox", 1), ("Hawk", 0), ("Elephant", 2)], ["Whale", "Dove", "Foreclose", "Umbrella"], [("Loan Shark", 3), ("Lemming", 0)]),
    64: ([2, 3, 0, 1], 9, 7, 3, [("Charging Bull", 2), ("Hawk", 1)], ["Dove", "Day Trader"], []),
    66: ([3, 0, 1, 2], 6, 20, 3, [("Dove", 3)], ["Fox"], [("Grizzly", 0), ("Crocodile", 0), ("Hawk", 0)]),
    68: ([0, 2, 1, 1], 24, 26, 7, [("Loan Shark", 0), ("Whale", 0)], ["Elephant", "Dove", "Stock Split", "Piggy Bank", "Riptide"], [("Fox", 0)]),
    72: ([1, 1, 2, 0], 24, 26, 10, [("Fox", 0), ("Dove", 1), ("Whale", 1)], ["Umbrella", "Trust Fund", "Riptide", "Rate Hike", "Merger"], [("Hawk", 1), ("Grizzly", 0)]),
    74: ([1, 1, 2, 0], 24, 26, 12, [("Fox", 3), ("Dove", 1), ("Whale", 1)], ["Stock Split", "Bailout", "Buyout", "Crash", "Poison Pill"], [("Hawk", 1), ("Lemming", 0)]),
    76: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Whale", 0)], ["Dove", "Short Sale"], [("Grizzly", 1), ("Crocodile", 0), ("Hawk", 0)]),
    78: ([0, 1, 2, 0], 24, 26, 4, [("Fox", 1), ("Dove", 0), ("Elephant", 0)], ["Short Sale"], [("Hawk", 0)], ["Whale", "Whale"]),
}
def scene(seed, decks, first=None):
    if seed not in SCENES: return real(seed, decks, 0)
    tape, mine, theirs, cash, floor, hand, foes, *more = SCENES[seed]
    f = real(seed, decks, 0); f.phase, f.turn, f.day = "main", 11, 5
    f.tape[5:9] = tape
    def row(i, names):
        for n, (name, debt) in enumerate(names):
            p = C.Piece(f"s{i}c{60+n}", K[name], i, i); p.new = False; p.debt = debt; f.seats[i].floor.append(p)
    f.seats[0].capital, f.seats[1].capital = mine, theirs
    f.seats[0].cash = f.seats[0].cash_most = cash
    f.seats[1].cash_most = 6
    row(0, floor); row(1, foes)
    f.seats[0].hand = [(f"s0c{80+n}", K[x]) for n, x in enumerate(hand)]
    if more: f.seats[1].hand = [(f"s1c{80+n}", K[x]) for n, x in enumerate(more[0])]; f.seats[1].cash_most = 8
    return f
C.new_floor = scene
import src.ai.finance.registry
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = scene
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=PORT, log_level="warning")
