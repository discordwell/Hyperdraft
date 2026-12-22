"""rec.py <game> <level> <seed>: a match of bot against bot as the page of seat k reads it, with the time each step took to come."""
import dataclasses, json, random, sys, time
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table.patience import Patience, on_the_clock

game, level, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
MOST = float(sys.argv[4]) if len(sys.argv) > 4 else 240
rules = table_game(game)
rng = random.Random(f"{game}{seed}")
decks = rules.decks()
if seed % 10 == 0:
    you, foe = rules.first_match()
else:
    you = rng.choice(decks).id
    foe = rng.choice([d.id for d in decks if d.id != you and (rules.seat_for(you) is None or rules.seat_for(d.id) != rules.seat_for(you))])
mine, theirs = rules.seat_for(you), rules.seat_for(foe)
at = mine if mine is not None else (1 - theirs if theirs is not None else seed % 2)
setup = Setup(game, (you, foe) if at == 0 else (foe, you), at, level, seed)
m = Match(f"rec{seed}", setup)
from src.table.ids import Counter, counted
with counted(Counter()):
    stand_in = rules.deal(dataclasses.replace(setup, you=None, level="regular")).bots[m.you]
quick = Patience("regular"); quick.seconds = 0.4
m.bots[m.you] = on_the_clock(stand_in, quick)
known = [(len(m.steps), None, m.side(m.mover), None)]
began = time.monotonic()
while m.mover is not None and time.monotonic() - began < MOST:
    side = m.side(m.mover)
    kind = rules.port.decision(m.game).kind
    if side == "you":
        quick.begin()
    t = time.monotonic()
    if not m.foe_step():
        break
    ms = (time.monotonic() - t) * 1000
    if side == "you":
        m.patience.begin()
    d = rules.port.decision(m.game) if m.ended is None else None
    known.append((len(m.steps), side, m.side(m.mover), round(ms), kind, d and d.kind))
out = {"id": m.id, "game": game, "level": level, "decks": {"you": you, "foe": foe}, "over": m.ended and dataclasses.asdict(m.ended),
       "known": known, "steps": [dataclasses.asdict(s) for s in m.steps]}
json.dump(out, open(f"/tmp/pace/m/{game}-{level}-{seed}.json", "w"))
print(game, level, seed, you, foe, "steps", len(m.steps), "over", bool(m.ended), "faults", len(m.faults), round(time.monotonic() - began), "s")
