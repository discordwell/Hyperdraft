import sys; sys.path.insert(0,'.')
from tests.table.test_depths import _walk, board, FLEETS
from collections import Counter
print(list(FLEETS))
for seed in range(16):
    c=Counter()
    for game,d in _walk(seed,200):
        p=board(game,d.seat)
        for o in p['you']['standing']: c[p['cards'][o]['name'], 'hits' in p['cards'][o].get('next',{})]+=1
    print(seed,dict(c))
