"""standing.py DEATHS MATCHES [n [skip]]   deaths left standing: the turn, what it did, the way out, and how it dies"""
import base, sys, json
from base import *
k = int(sys.argv[4]) if len(sys.argv) > 4 else 0
xs = [x for x in map(json.loads, open(sys.argv[1])) if x['way'] and x['left']][k:k + int(sys.argv[3])]
by = {m['seed']: m for m in matches(sys.argv[2])}
for x in xs:
    m = by[x['seed']]
    for seat, t, start, did, before, end in turns(m):
        if t != x['turn']: continue
        print(f"==== seed {x['seed']} turn {t} {start.sides[seat].cls} to move; winner {m['w']} at turn {m['turn']}")
        print(show(start)); print('DID:    ', named(start, did)); print('WAY OUT:', named(start, [Move(*v) for v in x['way']]))
        eyes = W.Eyes(before); n = eyes.world.clone(); n.do(END); eyes.theirs.nodes = 20000; l = eyes.theirs.line(eyes.theirs.sight(n))
        print('AT THE END:'); print(show(before)); print('DIES BY:', l and named(before, l)); print()
