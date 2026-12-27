"""openings2.py DECK: 200 openings, what Regular puts back, then what can be played in the first turn"""
import sys, os, collections, random
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.engine import clankers_core as C
from src.ai.clankers import bot as N
C.decks(); D = sys.argv[1]
if len(sys.argv) > 2:
    d = C.decks()[D]; cards = list(d.cards); cards[cards.index(sys.argv[2])] = sys.argv[3]; C.DECKS[D] = C.DeckList(d.id, d.name, d.core, d.line, d.face, tuple(cards))
for seat in (0, 1):
    n = collections.Counter()
    for seed in range(200):
        s = C.new_game(90000 + seed, *((D, 'ethos') if seat == 0 else ('ethos', D))); s.log = None
        bots = [N.Bot(q, N.QUICK, random.Random(seed)) for q in C.SEATS]
        while s.phase == 'mulligan': C.do(s, bots[C.to_move(s)[0]].move(s))
        while s.active != seat: C.do(s, bots[C.to_move(s)[0]].move(s))
        n[len({m[1] for m in C.moves(s) if m[0] in ('build', 'weld', 'down', 'run', 'set')})] += 1
    print(D, sys.argv[2:], 'seat', seat, 'nothing in', n[0] / 2, '%', sorted(n.items()))
