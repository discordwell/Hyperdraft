import sys, random; sys.path.insert(0, "~/wt/pokemon")
from tests.table.test_guest import *
game="pokemon"
for seed in range(24, 27):
    match, rng = seat_two(game, seed), random.Random(seed)
    for _ in range(60):
        if match.ended is not None: break
        move, mover = rng.choice(moves_of(match)), match.mover
        reader = next(s for s in match.seats if s != mover)
        told, known, own = len(match.seen[reader]), set(match.board(seat=reader)["cards"]), set(match.board(seat=mover)["cards"])
        assert match.act(move.id, mover) is None
        own |= set(match.board(seat=mover)["cards"])
        for step in match.seen[reader][told:]:
            leak = {step.source, *step.targets} & (own - known - set(step.board["cards"]))
            if step.by == "foe" and leak:
                print(seed, move.label, "|", [(s.kind, s.label, s.targets) for s in match.seen[reader][told-3:]])
                for s in match.seen[reader][told-2:]: print("   ", s.label, "b15 on the reader's board:", leak & set(s.board["cards"]), s.board.get("ask") and s.board["ask"].get("prompt"), s.beats)
