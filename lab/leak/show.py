import json, random, sys
sys.path.insert(0, ".")
from tests.table.test_match import begin, enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
game, seed, label, name = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
rules = table_game(game); decks = [d.id for d in rules.decks()]
rng = random.Random(seed); a, b = rng.choice(decks), rng.choice(decks)
try:
    seat = rules.seat_for(a)
    s2 = Setup(game, (a, b), seed % 2, "regular", seed) if seat is None else Setup(game, (a, b) if seat == 0 else (b, a), seat, "regular", seed)
    m = Match("0" * 16, s2)
except Exception: m = Match("0" * 16, setup(game, seed))
m.bots = {p: _Random(seed) for p in m.bots}
def text(m): return [json.dumps(m.board(), ensure_ascii=False), json.dumps([s.label for s in m.steps], ensure_ascii=False), json.dumps([x.label for x in m.legal()], ensure_ascii=False)]
for _ in range(80):
    while m.foe_step(): pass
    if m.ended is not None: break
    move = rng.choice(enabled(m)); before = text(m)
    if m.act(move.id) is not None: continue
    if move.label.startswith(label):
        for part, b4, t in zip(("board", "steps", "legal"), before, text(m)):
            i = -1
            while (i := t.find(name, i + 1)) >= 0 and name not in b4: print(part, "...", t[max(0, i - 200): i + 120], "\n")
        print("undo:", m.undo_refusal); break
