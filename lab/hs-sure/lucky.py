"""lucky.py COUNT MATCHES   turns won that the search does not call sure: is there anything random or hidden in them"""
import base, sys, json
from base import *
xs = [x for x in map(json.loads, open(sys.argv[1])) if not x['line'] and x['won']]
by = {m['seed']: m for m in matches(sys.argv[2])}
for x in xs:
    for seat, t, start, did, before, end in turns(by[x['seed']]):
        if t != x['turn']: continue
        g = start.clone(); what = []
        for mv in did:
            r = g.rng; g.blind = False; d = [len(s.deck) for s in g.sides]; g.do(mv)
            if g.blind: what.append(f"{named(start, [mv])}: " + ('dice' if g.rng != r else 'draw' if d[seat] != len(g.sides[seat].deck) else 'trap'))
        more = W.winning(start, 200000)
        print(f"==== seed {x['seed']} turn {t} {start.sides[seat].cls}; turned up: {what}; with 200000: {bool(more)}"); print(show(start)); print('DID:    ', named(start, did))
