"""After a move that can still be taken back: did a card's name appear that this seat could not have read before?"""
import importlib, json, random, sys, time
from collections import Counter
sys.path.insert(0, ".")
from tests.table.test_match import begin, enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
game, end = sys.argv[1], time.time() + float(sys.argv[2])
rules = table_game(game)
names = sorted({c.key.name for c in importlib.import_module(f"src.wiki.{game}").build().cards}, key=len, reverse=True)
decks = [d.id for d in rules.decks()]
def text(m):
    return json.dumps(m.board(), ensure_ascii=False) + json.dumps([s.label for s in m.steps], ensure_ascii=False) + json.dumps([a.label for a in m.legal()], ensure_ascii=False)
found, eg, n, undoable, seed = Counter(), {}, 0, 0, int(sys.argv[3]) if len(sys.argv) > 3 else 0
while time.time() < end:
    seed += 1; rng = random.Random(seed)
    s = setup(game, seed)
    a, b = rng.choice(decks), rng.choice(decks)
    try:
        seat = rules.seat_for(a); 
        if seat is None: s2 = Setup(game, (a, b), seed % 2, "regular", seed)
        else: s2 = Setup(game, (a, b) if seat == 0 else (b, a), seat, "regular", seed)
        m = Match("0" * 16, s2)
    except Exception: m = Match("0" * 16, s)
    m.bots = {p: _Random(seed) for p in m.bots}
    for _ in range(80):
        while m.foe_step(): pass
        if m.ended is not None or time.time() > end: break
        moves = enabled(m); move = rng.choice(moves); before = text(m)
        if m.act(move.id) is not None: continue
        n += 1
        if m.undo_refusal is not None: continue
        undoable += 1
        after = text(m)
        new = [x for x in names if x in after and x not in before and x not in move.label]
        if new:
            k = (move.kind, move.label.split(" (")[0][:60], new[0]); found[k] += 1; eg.setdefault(k, (seed, m.setup.decks, [s.label for s in m.steps][-3:]))
print(f"== {game}: {n} moves, {undoable} could be taken back, {sum(found.values())} showed a new name")
for k, c in found.most_common(12): print("  ", c, k, eg[k])
