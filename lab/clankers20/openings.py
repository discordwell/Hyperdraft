"""openings.py DECK [OUT IN]: 1000 openings of a deck: how many cards of the first hand can be played in the first turn, first and second seat"""
import sys, os, collections, random
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.engine import clankers_core as C
C.decks()
D = sys.argv[1]
if len(sys.argv) > 2:
    d = C.decks()[D]; cards = list(d.cards); cards[cards.index(sys.argv[2])] = sys.argv[3]; C.DECKS[D] = C.DeckList(d.id, d.name, d.core, d.line, d.face, tuple(cards))
for seat in (0, 1):
    n = collections.Counter()
    for seed in range(1000):
        s = C.new_game(90000 + seed, *((D, 'ethos') if seat == 0 else ('ethos', D))); s.log = None
        while s.phase == 'mulligan': C.do(s, ('keep',)) if ('keep',) in C.moves(s) else C.do(s, C.moves(s)[0])
        while s.active != seat: C.do(s, ('end',)) if ('end',) in C.moves(s) else C.do(s, C.moves(s)[0])
        n[len({m[1] for m in C.moves(s) if m[0] in ('build', 'weld', 'down', 'run', 'set')})] += 1
    print(D, sys.argv[2:], 'seat', seat, sorted(n.items()))
