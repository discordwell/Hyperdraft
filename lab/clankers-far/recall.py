"""LAB=n1 python recall.py MATCHES COUNTED NODES...   how many of the counter's sure wins win.py finds (of the seat to move, and of the other side after a turn), and its time"""
import base, sys, json, time
from base import *
from src.ai.clankers import win as W
R = [json.loads(l) for f in sys.argv[2].split(',') for l in open(f)]; ks = {r['k'] for r in R}
S = {(u['k'], u['turn']): u for f in sys.argv[1].split(',') for l in open(f) for u in json.loads(l)['turns'] if u['k'] in ks}
P = []
for r in R:
    u = S[r['k'], r['turn']]; P.append((W.in_sight(up(u['start']), r['seat']), r['seat'], r['win'], (r['k'], r['turn'], r['decks'][r['seat']]), r['short']))
    if 'dead' in r and u['end']['phase'] != 'over': P.append((W.in_sight(up(u['end']), r['seat']), 1 - r['seat'], r['dead'], (r['k'], r['turn'], r['decks'][1 - r['seat']], 'then'), r['dead_short']))
print(len(P), 'positions', sum(p[2] is not None for p in P), 'won by the counter')
V = '-v' in sys.argv
TS = [[float(x) for x in a[1:].split(',')] for a in sys.argv[3:] if a[0] == '='] or [None]
for n, tune in [(int(a), t) for t in TS for a in sys.argv[3:] if a != '-v' and a[0] != '=']:
    if tune: W.TUNE[:len(tune)] = tune
    ts, ms, ex, got = [], [], [], 0
    for w, me, truth, name, short in P:
        far = W.Search(me, w.turn, 0, lambda: False).far(w); t = time.perf_counter(); line = W.winning(w, me, n, lambda: False); ts.append((time.perf_counter() - t, name))
        if truth is not None:
            if line is None: ms.append((round(far, 1), len(truth), *name, ' / '.join(truth)))
            else: got += 1
        elif line is not None: ex.append((round(far, 1), len(line), *name, short, ' / '.join(' '.join(m) for m in line)))
    ts.sort(reverse=True)
    print(tune or '', n, 'found', got, 'missed', len(ms), 'only here', len(ex), '| ms mean', round(1000 * sum(t[0] for t in ts) / len(ts), 2), 'p99', round(1000 * ts[len(ts) // 100][0], 1), 'max', round(1000 * ts[0][0], 1), ts[0][1])
    if V:
        for m in ms: print('  missed', *m)
        for m in ex: print('  only here', *m)
