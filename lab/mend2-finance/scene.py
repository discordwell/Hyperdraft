"""A server on which a Finance match starts in a set scene. Test only."""
import os, sys
PORT = int(sys.argv[1])
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{PORT}"
sys.path.insert(0, os.getcwd())
from src.engine import finance_core as C
import src.cards.finance.floor
K = C.CARDS
real = C.new_floor
def scene(seed, decks, first=None):
    f = real(seed, decks, 0)
    f.phase, f.turn, f.day = "main", 11, 5
    f.tape[5:9] = [2, 0, 1, 0]
    def row(i, *names):
        for n, (name, debt, fresh, *more) in enumerate(names):
            p = C.Piece(f"s{i}c{60+n}", K[name], i, i); p.new = "new" in more; p.debt = debt; p.fresh = fresh; p.spent = "spent" in more
            f.seats[i].floor.append(p)
    f.seats[0].capital, f.seats[1].capital = 24, 26
    f.seats[0].cash = f.seats[0].cash_most = {2: 7, 12: 3, 22: 0, 42: 3}[seed]
    row(0, ("Loan Shark", 2, 0), ("Fox", 2, 1), ("Vulture", 1, 1, "spent"), ("Hyena", 1, 1, "new"))
    f.seats[0].hand = [(f"s0c{80+n}", K[x]) for n, x in enumerate(("Whale", "Dove", "Riptide"))]
    row(1, ("Magpie", 1, 0), ("Vulture", 0, 0), ("Grizzly", 0, 0))
    if seed == 42: # their attack comes into Riptide
        q = C.Piece("s0c95", K["Riptide"], 0, 0); f.seats[0].hidden.append(q)
        f.seats[0].floor.clear()
    for _ in range(2): f.make(K["Lemming"], 1)
    return f
C.new_floor = scene
import src.ai.finance.registry
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = scene
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=PORT, log_level="warning")
