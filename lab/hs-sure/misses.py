"""misses.py COUNT MATCHES [n]   print sure wins that were not taken"""
import base, sys, json
from base import *
cnt = [x for x in map(json.loads, open(sys.argv[1])) if x['line'] and not x['won']]
ms = {(m['seed'], m['A']): m for m in matches(sys.argv[2])}
by = {m['seed']: m for m in matches(sys.argv[2])}
for x in cnt[:int(sys.argv[3]) if len(sys.argv) > 3 else 5]:
    m = by[x['seed']]
    for seat, t, start, did, before, end in turns(m):
        if t == x['turn']:
            print(f"==== seed {x['seed']} turn {t} {CARDS['hero_'+start.sides[seat].cls].cls} to move; winner {m['w']} at turn {m['turn']}")
            print(show(start)); print('SURE:', named(start, [Move(*v) for v in x['line']])); print('DID: ', named(start, did)); print()
