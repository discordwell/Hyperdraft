"""Which cards leave the board for a hidden place, and what the page would call it. bounce.py <game> <seconds>"""
import json, random, re, sys, time
from collections import Counter
sys.path.insert(0, ".")
from tests.table.test_match import enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
game, end = sys.argv[1], time.time() + float(sys.argv[2])
rules = table_game(game)
decks = [d.id for d in rules.decks()]
UNSEEN = re.compile(r"(^|\.)(\w*(hand|library|deck)\w*)(\.|$)", re.I)
GONE = re.compile(r"(^|\.)(\w*(graveyard|discard|trash|exile|banish|removed|scrap|gone|lost|dead|wreck)\w*)(\.|$)", re.I)
def zones(board):
    out, cards = {}, board["cards"]
    def walk(v, path):
        if isinstance(v, str):
            if v in cards: out.setdefault(v, path)
        elif isinstance(v, (list, tuple)):
            for i, x in enumerate(v): walk(x, path if isinstance(x, str) else f"{path}.{i}")
        elif isinstance(v, dict):
            for k, x in v.items():
                if path or k != "cards": walk(x, f"{path}.{k}" if path else k)
    walk(board, "")
    return out
found, eg, n, seed = Counter(), {}, 0, 0
while time.time() < end:
    seed += 1; rng = random.Random(seed)
    a, b = rng.choice(decks), rng.choice(decks)
    try:
        seat = rules.seat_for(a)
        s2 = Setup(game, (a, b) if seat in (None, 0) else (b, a), seed % 2 if seat is None else seat, "regular", seed)
        m = Match("0" * 16, s2)
    except Exception: m = Match("0" * 16, setup(game, seed))
    m.bots = {p: _Random(seed) for p in m.bots}
    seats = list(m.seats)
    was = {s: m.board(seat=s) for s in seats}
    for _ in range(250):
        if m.ended is not None or time.time() > end: break
        if not m.foe_step():
            if m.act(rng.choice(enabled(m)).id) is not None: continue
        n += 1
        now = {s: m.board(seat=s) for s in seats}
        zw, zn = {s: zones(was[s]) for s in seats}, {s: zones(now[s]) for s in seats}
        for v in seats:
            o = next(x for x in seats if x != v)
            own = [now[o]["cards"][i].get("name") for i, z in zn[o].items() if re.search("^you.*hand", z) and i not in zw[o]]
            for i, z in zw[v].items():
                if UNSEEN.search(z): continue
                to = zn[v].get(i)
                if to == z: continue
                true = zn[o].get(i)
                name = was[v]["cards"][i].get("name")
                fr = re.sub(r"\d+", "N", z)
                if to is None:
                    key = (fr, "hand" if true and "hand" in true else f"NAME in hand" if true is None and name in own else f"other sees {true}")
                elif re.search("hand", to): key = (fr, "visible " + re.sub(r"\d+", "N", to))
                else: continue
                found[key] += 1
                e = eg.setdefault(key, {})
                if len(e) < 6: e.setdefault(name, f"seed {seed}: {m.steps[-1].label[:80]}" if m.steps else "")
        was = now
print(f"== {game}: {n} moves, {seed} matches")
for k, c in found.most_common(24): print("  ", c, k, eg[k])
