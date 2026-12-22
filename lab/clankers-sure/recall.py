"""LAB=n1 python recall.py MATCHES COUNTED NODES...   how many of the counter's sure wins win.py finds, and its time over all turns"""
import base, sys, json, time
from base import *
from src.ai.clankers import win as W, exact as X
S = {(u['k'], u['turn']): u for f in sys.argv[1].split(',') for l in open(f) for u in json.loads(l)['turns']}
R = [json.loads(l) for f in sys.argv[2].split(',') for l in open(f)]
for n in map(int, sys.argv[3:]):
    got = miss = extra = 0; ts = []; ex = []; ms = []
    for r in R:
        u = S[r['k'], r['turn']]; w = W.in_sight(up(u['start']), r['seat']); t = time.perf_counter(); far=W.Search(r['seat'],w.turn,0).far(w); line = W.winning(w, r['seat'], n); ts.append((time.perf_counter() - t, r['k'], r['turn']))
        if r['win'] is not None:
            if line is None: miss += 1; ms.append((r['k'], r['turn'], len(r['win']), round(far,1)))
            else: got += 1
        elif line is not None: extra += 1; ex.append((r['k'], r['turn'], r['short'], r['won'], [' '.join(m) for m in line]))
    ts.sort(reverse=True)
    print(n, 'found', got, 'missed', miss, 'only here', extra, '| ms mean', round(1000 * sum(t[0] for t in ts) / len(ts), 2), 'p99', round(1000 * ts[len(ts) // 100][0], 1), 'max', round(1000 * ts[0][0], 1), ts[0][1:]); print('  missed', ms[:12]); print('  only here', ex[:5])
