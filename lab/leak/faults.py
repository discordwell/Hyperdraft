"""Random matches of one game: every step that says a card or the game broke, with its traceback."""
import io, os, random, sys, time, contextlib
from collections import Counter
sys.path.insert(0, os.getcwd())
from tests.table.test_match import enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
game, end, seed = sys.argv[1], time.time() + float(sys.argv[2]), int(sys.argv[3])
rules = table_game(game); decks = [d.id for d in rules.decks()]
matches = bad = moves = 0; seen = Counter()
while time.time() < end:
    seed += 1; matches += 1; rng = random.Random(seed); a, b = rng.choice(decks), rng.choice(decks)
    try:
        seat = rules.seat_for(a)
        s = Setup(game, (a, b), seed % 2, "regular", seed) if seat is None else Setup(game, (a, b) if seat == 0 else (b, a), seat, "regular", seed)
        m = Match("0" * 16, s)
    except Exception: m = Match("0" * 16, setup(game, seed))
    m.bots = {p: _Random(seed) for p in m.bots}
    err = io.StringIO()
    with contextlib.redirect_stderr(err):
        try:
            for _ in range(400):
                if m.ended is not None or time.time() > end: break
                if not m.foe_step(): m.act(rng.choice(enabled(m)).id)
                moves += 1
        except Exception as e:
            print(game, seed, m.setup.decks, "RAISED", repr(e)[:200])
            bad += 1
    fs = [s.label for s in m.steps if s.kind == "fault"]
    if fs or m.broke:
        bad += 1; seen[(fs or ["broke off"])[0]] += 1
        if seen[(fs or ["broke off"])[0]] == 1:
            print(game, seed, m.setup.decks, m.setup.you if hasattr(m.setup, "you") else "", fs[:2], [l for l in err.getvalue().split("\n") if l.strip()][-5:])
print(f"== {game}: {matches} matches, {moves} moves, {bad} with a fault", dict(seen))
