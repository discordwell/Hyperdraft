"""A guest's match in one process, no model: Hard across; helpers for looking at what think says."""
import sys, random, time; sys.path.insert(0, '.')
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table import thinking, telling
from src.table.guest import Seat, Guest
def open_(deck, foe, seed, against='hard', me=0):
    decks = (deck, foe) if me == 0 else (foe, deck)
    m = Match("1"*16, Setup("yugioh", decks, None, against, seed, {}, me)); m.guest_ = Guest("CODE-0000"); return m, Seat(m, m.guest_)
def theirs(m):
    while m.ended is None and m.foe_step(): pass
if __name__ == '__main__':
    m, c = open_(sys.argv[1], sys.argv[2], int(sys.argv[3]), me=int(sys.argv[4]) if len(sys.argv) > 4 else 0); sec = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0; most = int(sys.argv[6]) if len(sys.argv) > 6 else 8
    theirs(m); n = 0
    while m.ended is None and n < most:
        if c.mine:
            n += 1; print('=' * 100); print(c.report())
            if c.worth_thinking():
                t = time.time(); print('\n' + thinking.think(c, sec)); print(f'-- {time.time()-t:.1f} s'); ids = [x.id for x in c.weighed[1][0].line]
            else: ids = [next(x for x in m.legal(c.seat) if not x.disabled_reason).id]
            print('>> ', c.make(ids))
        theirs(m)
        while c.rest and m.ended is None: print('>> after their answer', c.answered()); theirs(m)
    print(m.ended)
