import sys, time, threading; sys.path.insert(0, sys.argv[1])
from tests.table.mtg_table import table
from src.table.guest import Seat, Guest
from src.table import thinking
import src.table.games.mtg as M
n, foe_n, secs = int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); at = sys.argv[5] if len(sys.argv) > 5 else "main1"
names = ["Grizzly Bears", "Hired Claw", "Hexing Squelcher", "Badgermole Cub"]
from tests.mtg_small_cards import CARDS
names = [x for x in names if x in CARDS]
kw = {"at": at}
if at == "block":
    from tests.table.mtg_table import Passer
    kw = {"active": "foe", "bot": lambda: Passer(["Attack with"])}
t = time.monotonic()
m = table({"board": ["Mountain"]*6 + ["Forest"]*6 + [names[i % len(names)] for i in range(n)], "hand": ["Shock", "Burst Lightning", "Hired Claw", "Grizzly Bears"], "library": ["Grizzly Bears", "Mountain"]*15},
          {"board": ["Mountain"]*12 + [names[i % len(names)] for i in range(foe_n)], "hand": ["Shock"]*3, "library": ["Grizzly Bears", "Mountain"]*15}, **kw)
print(sys.argv[2:], "kind", m.rules.port.decision(m.game).kind, "setup", round(time.monotonic()-t, 2), end=" ")
m.guest = m.you; c = Seat(m, Guest("BCDF-2345")); c.guest.name = "x"; m.setup = __import__('dataclasses').replace(m.setup, guest=0)
marks = {}
real_lines = M.MagicTable.lines
def lines(self, *a):
    t = time.monotonic(); r = real_lines(self, *a); marks["lines"] = (round(a[3], 2), round(time.monotonic() - t, 2)); return r
M.MagicTable.lines = lines
type(m.rules).lines = lines
worst = [0.0]; stop = []
def beat():
    while not stop:
        b = time.monotonic(); time.sleep(0.005); worst[0] = max(worst[0], time.monotonic() - b)
threading.Thread(target=beat, daemon=True).start()
t = time.monotonic(); said = thinking.think(c, secs); el = time.monotonic() - t; stop.append(1)
print(f"think({secs}) took {el:.1f}s; lines (asked, took) {marks.get('lines')}; tries {[w.tries for w in c.weighed[1]]}; another thread waited at most {worst[0]:.2f}s")
