"""weigh.py <match> <k> <tries> <ends>: each of the plans Hard plays on, weighed by play_on as Hard does it (QUICKEST, 4 turns ahead) `tries` times, and played to the end by QUICK `ends` times, on the same deals."""
import sys, random
from ask import *
from src.ai.clankers.bot import play_on, QUICKEST, QUICK
s, log = at(sys.argv[1], int(sys.argv[2])); s.log = None; i = C.to_move(s)[0]; T, E = int(sys.argv[3]), int(sys.argv[4])
b = N.Bot(N.SEATS[i], N.HARD, random.Random(1)); found = b._plans(b._dealt(s)) if C.to_move(s)[1] == 'main' else b._blocks(s); alive = b._unlike(s, found)
for x in alive: x.a = x.b = 0.0
for n in range(max(T, E)):
    deal, seed = b._dealt(s), b.rng.randrange(1 << 30)
    for x in alive:
        w = C.clone(deal); b._play(w, x.moves)
        if n < T: x.a += play_on(C.clone(w), i, random.Random(seed), s.turn + N.HARD.ahead, QUICKEST, b.end)
        if n < E: x.b += play_on(C.clone(w), i, random.Random(seed), s.turn + 60, QUICK, b.end)
for x in alive: print(f'guess {100 * x.won / x.tries:3.0f}  played on {100 * x.a / max(T, 1):3.0f}  to the end {100 * x.b / max(E, 1):3.0f} |', ' | '.join(x.moves))
