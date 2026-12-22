"""A guest's whole look (think) for random mid-match positions: how long it takes and the longest time another thread cannot run."""
import sys, time, random, threading
sys.path.insert(0, sys.argv[1]); G = sys.argv[2]
from dataclasses import replace
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match
from src.table.thinking import think
R = table_game(G); ids = [d.id for d in R.decks()]
end = time.monotonic() + float(sys.argv[3]); rng = random.Random(int(sys.argv[4])); took, gaps = [], []
while time.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids)
    if R.seat_for(a) is not None and (R.seat_for(a), R.seat_for(b)) != (0, 1): continue
    m = Match("0"*16, Setup(G, (a, b), 0, "regular", rng.getrandbits(20), guest=1)); stop = rng.randint(10, 90)
    chairs = {m.seats[1]: Seat(m, Guest(new_code()))}
    while m.ended is None and len(m.log) < stop:
        m.act(rng.choice([x for x in m.legal(m.mover) if not x.disabled_reason]).id, m.mover)
    while m.ended is None and not chairs[m.seats[1]].mine:
        m.act(rng.choice([x for x in m.legal(m.mover) if not x.disabled_reason]).id, m.mover)
    if m.ended is not None: continue
    c = chairs[m.seats[1]]
    own = []
    ids_ = []; w = None; here = m.legal(c.seat)
    for _ in range(40):
        here = [x for x in here if not x.disabled_reason and x.kind not in ("end_turn", "end")]
        if not here: break
        ids_.append(rng.choice(here).id); here, w = m.next_moves(ids_[-1], c.seat, w)
    if ids_: own = [tuple(m.ahead(ids_, c.seat)["moves"])]; own = [o for o in own if o]
    box = {}
    def run():
        t = time.monotonic(); box["said"] = think(c, 4.0, own); box["t"] = time.monotonic() - t
    th = threading.Thread(target=run); th.start(); last = time.monotonic(); worst = 0
    while th.is_alive():
        time.sleep(.002); n = time.monotonic(); worst = max(worst, n - last); last = n
    if "t" not in box: print("BROKE", a, b, len(m.log)); continue
    took.append((round(box["t"], 2), a, b, len(m.log), len(own[0]) if own else 0)); gaps.append(round(worst, 3))
took.sort(reverse=True); gaps.sort(reverse=True)
print(G, len(took), "looks of 4 s; longest", took[:4], "gaps", gaps[:6])
