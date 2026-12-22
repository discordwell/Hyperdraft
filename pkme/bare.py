"""Matches Regular lost with no Pokemon left: what it did each turn. bare.py DECK N"""
import sys, os
sys.path.insert(0, os.getcwd()); sys.path.insert(0, 'scripts')
A = sys.argv[1:]; sys.argv = sys.argv[:1]
import pokemon_lab as L
from src.ai.core.seeds import seed_for
P, S = L.PORT, L.SEATS
X, Y = L.maker('regular'), L.maker('hard:deals=0')
found = 0
for i in range(400):
    b = [d for d in L.D.DECKS if d != A[0]][i % 5]
    seed = seed_for(31, 'bare', i)
    m = L.registry.build_match(seed, A[0], b, X(seed), Y(seed + 1)); g = m.game; log = []; turn = -1
    while (d := P.decision(g)) is not None and g.turn < 120:
        act = m.bots[d.seat].decide(g, d, P)
        s = g.seats[0]
        if d.seat == 'p1':
            if g.turn != turn:
                turn = g.turn; log.append(f"T{turn} {'first' if g.first == 0 else 'second'} act={g.face(s.active).name if s.active else '-'} bench={[g.face(x).name for x in s.bench]} hand={sorted(g.cards[c].name for c in s.hand)}")
            log.append('     ' + act.label)
        P.apply(g, act)
    if g.winner == 1 and g.cause == 'no_pokemon':
        found += 1; print(f'\n#### {A[0]} v {b} seed {seed} turns {g.turn}, match {i}'); print('\n'.join(log))
        if found >= int(A[1]): break
