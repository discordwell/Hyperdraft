import sys, os, json
E = os.path.expanduser('$LEAD/reports/even'); sys.path.insert(0, E); rowsf = sys.argv[1].split(','); sys.argv = ['fit.py', E + '/finance.py', 'x']
import numpy as np, cloud, fit as X
G = cloud.game(E + '/finance.py'); D = list(G.DECKS); rows = [r for p in rowsf for r in map(json.loads, open(f'/tmp/fineven/out/{p}.jsonl')) if 'err' not in r and r['w'] in (0, 1)]
like = X.Fit(G, [r for r in rows if r['level'] == 'regular'], 'regular'); f = X.Fit(G, [r for r in rows if r['level'] != 'regular'], 'hard:tries=60', like=like); T = f.draws(400); m = f.t[None]
for name, t in (('mean', m), ('third', m + .33 * (T[:150] - m)), ('draws', T[:300])):
    for price in (.001, .003):
        s, pick = min((X.search([X.Side(f, t, 1)], price, 5, dict(decks={}, numbers={}), set(), k, 15000) for k in range(3)), key=lambda x: x[0])
        print('\n##', name, price, X.size(pick), X.words(G, pick)); X.told(*f.table(T, pick), D)
        json.dump(pick, open(f'/tmp/fineven/out/best-{name}-{price}.json', 'w'))
