import random, sys
sys.path.insert(0,'~/wt/check-chair')
from tests.table.test_guest import seat_two, moves_of
for seed in range(24,27):
    match, rng = seat_two('pokemon', seed), random.Random(seed)
    for n in range(60):
        if match.ended is not None: break
        move, mover = rng.choice(moves_of(match)), match.mover
        reader = next(s for s in match.seats if s != mover)
        told, known, own = len(match.seen[reader]), set(match.board(seat=reader)["cards"]), set(match.board(seat=mover)["cards"])
        t2=len(match.seen[mover])
        assert match.act(move.id, mover) is None
        own |= set(match.board(seat=mover)["cards"])
        for step in match.seen[reader][told:]:
            if step.by=="foe" and {step.source,*step.targets} & (own-known-set(step.board["cards"])):
                print(seed,n,move.label,'|',move.id)
                for s in match.seen[reader][told:]: print('  reader',s.by,s.label,s.source,s.targets,[ (b.get('do'),b.get('cards'),b.get('card')) for b in s.beats])
                for s in match.seen[mover][t2:]: print('  mover',s.by,s.label,s.source,s.targets,[ (b.get('do'),b.get('cards'),b.get('card')) for b in s.beats])
                sys.exit()
