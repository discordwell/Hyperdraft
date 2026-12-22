"""A server on which every Finance match starts in a full street (8 against 7), to see the crowded board. Test only."""
import os, sys, random
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = "/tmp/hd-table-8302"
sys.path.insert(0, os.getcwd())
from src.engine import finance_core as C
real = C.new_floor
N = int(os.environ.get("CROWD", "8"))
def crowded(seed, decks, first=None):
    f = real(seed, decks, 0)
    rng = random.Random(seed); f.tape[:4] = [2, 1, 3, 0]
    for i in (0, 1):
        s = f.seats[i]; s.capital = 24 - 3 * i; s.cash_most = 4
        pool = [c for c in s.library if c[1].kind == C.TRADER] ; rng.shuffle(pool)
        for cid, card in pool[:N - i]:
            s.library.remove((cid, card)); p = C.Piece(cid, card, i, i); p.new = False; p.debt = rng.randrange(card.credit + 1); s.floor.append(p)
            gear = next((c for c in s.library if c[1].kind == C.GEAR), None)
            if gear and rng.random() < .5: s.library.remove(gear); f.wear(p, gear[0], gear[1], i)
        for kind, row in ((C.FIXTURE, s.fixtures), (C.HIDDEN, s.hidden)):
            seen = set()
            for cid, card in [c for c in s.library if c[1].kind == kind]:
                if card.name in seen or len(row) >= 3: continue
                seen.add(card.name); s.library.remove((cid, card)); row.append(C.Piece(cid, card, i, i))
        for name in filter(None, os.environ.get("GIVE", "").split(",")):
            c = next((c for c in s.library if c[1].name == name), None)
            if c: s.library.remove(c); s.hand.append(c)
    if os.environ.get("TAPE"): f.tape[:4] = [int(x) for x in os.environ["TAPE"].split()]
    f.settle(); return f
C.new_floor = crowded
import src.ai.finance.port as port
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = crowded
import uvicorn
from src.server.main import socket_app
for m in list(sys.modules.values()):
    if getattr(m, "new_floor", None) is real: m.new_floor = crowded
uvicorn.run(socket_app, host="127.0.0.1", port=8302, log_level="warning")
