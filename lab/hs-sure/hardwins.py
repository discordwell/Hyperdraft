import base, sys, json, time
from base import *
want = [tuple(map(int, a.split(':'))) for a in sys.argv[2:]]
for m in matches(sys.argv[1]):
    if any(s == m['seed'] for s, _ in want):
        for seat, t, start, did, b, e in turns(m):
            if (m['seed'], t) in want:
                need = next((n for n in (1000, 2000, 4000, 6000, 8000, 12000, 24000, 48000) if W.winning(start, n)), 0)
                l = W.winning(start, need or 1); w = W.Eyes(start); print('====', m['seed'], t, start.sides[seat].cls, 'needs', need, 'hidden', W._hidden(w.world.sides[1 - seat]), 'far', W.Search(seat, w.traps, 10**6).far(w.world)); print(show(start)); print('LINE', l and named(start, l))
