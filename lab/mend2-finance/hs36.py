import os, random, sys, traceback
sys.path.insert(0, os.getcwd())
from tests.table.test_match import enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
import src.table.games.hearthstone as H
rules = table_game("hearthstone"); decks = [d.id for d in rules.decks()]
bad = 0
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    rng = random.Random(seed); a, b = rng.choice(decks), rng.choice(decks)
    m = Match("0" * 16, Setup("hearthstone", (a, b), seed % 2, "regular", seed)); m.bots = {p: _Random(seed) for p in m.bots}
    try:
        for _ in range(250):
            if m.ended is not None: break
            if not m.foe_step(): m.act(rng.choice(enabled(m)).id)
        if m.steps and m.steps[-1].kind == "fault": bad += 1; print(seed, a, b, "fault", m.steps[-1].label)
        fs = [(s.n, s.kind, s.label) for s in m.steps if s.kind == "fault"]
        if fs: print(seed, a, b, len(m.steps), fs, m.ended)
    except Exception as e:
        bad += 1; tb = traceback.extract_tb(e.__traceback__); print(seed, a, b, len(m.steps), m.steps[-1].label, repr(e), [(f.name, f.lineno) for f in tb][-5:])
print("bad", bad)
