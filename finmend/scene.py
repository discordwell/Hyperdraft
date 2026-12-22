"""A server on which a Finance match starts in the scene named in the file `scene` beside this. Test only."""
import os, sys
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = "/tmp/hd-table-8311"
sys.path.insert(0, os.getcwd())
from src.engine import finance_core as C
import src.cards.finance.floor
K = C.CARDS
real = C.new_floor
def scene(seed, decks, first=None):
    f = real(seed, decks, 0)
    which = open("/tmp/finmend/scene").read().strip()
    f.phase, f.turn, f.day = "main", 11, 5
    f.tape[5:9] = [2, 3, 1, 0]
    def row(i, *names):
        for n, (name, debt) in enumerate(names):
            p = C.Piece(f"s{i}c{60+n}", K[name], i, i); p.new = False; p.debt = debt
            (f.seats[i].fixtures if p.card.kind == C.FIXTURE else f.seats[i].floor).append(p)
    def hand(i, *names):
        f.seats[i].hand = [(f"s{i}c{80+n}", K[name]) for n, name in enumerate(names)]
    for i in (0, 1): f.seats[i].cash = f.seats[i].cash_most = 5
    if which == "block":
        f.seats[0].capital, f.seats[1].capital = 28, 35
        f.active, f.turn = 1, 12
        row(0, ("Baby Roach", 1), ("Vulture", 2), ("Hyena", 0)); hand(0, "Crash", "Default", "Phoenix")
        row(1, ("Black Swan", 0), ("Bear Cub", 0)); hand(1, "Grizzly", "Rate Hike")
        f.sent = [p.id for p in f.seats[1].floor]
        for p in f.seats[1].floor: p.spent = True
        f.fought, f.phase = True, "block"
    else:
        f.seats[0].capital, f.seats[1].capital = 24, 26
        row(0, ("Fox", 2), ("Zombie Company", 4), ("Lone Wolf", 1)); hand(0, "Forced Sale", "Bailout", "Dove", "Rate Hike", "Dead Cat Bounce", "Default", "Merger")
        f.seats[0].discard = [("s0c90", K["Hyena"])]
        row(1, ("Fox", 1), ("Hawk", 1)); hand(1, "Grizzly", "Rate Hike")
    return f
C.new_floor = scene
import src.ai.finance.registry
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = scene
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=8311, log_level="warning")
