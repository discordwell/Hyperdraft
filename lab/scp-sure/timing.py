"""TREE=worktree python timing.py DIR TURNS OUT [SPECS]   whole turns out of the kept matches, thought through by old and new Hard at the table's clock (CPU seconds): time a move and a turn"""
import base, sys, glob, pickle, random, time, json
from base import *
S = []
for f in sorted(glob.glob(sys.argv[1] + '/*.pkl')):
    r = pickle.load(open(f, 'rb')); cur = None
    for d, i, m, _t in r['steps']:
        if i == d['seat']:
            if cur is None or cur[0][0]['turn'] != d['turn']: cur = []; S.append(cur)
            cur.append((d, i))
random.Random(4).shuffle(S); SP = {'old': 'hard:sure=0', 'sure': 'hard', 'deep': 'hard:ahead=4'}; T = {k: [[], []] for k in SP}; t00 = time.time()
for turn in S[:int(sys.argv[2])]:
    for name, spec in SP.items():
        b = bot(turn[0][1], spec, 5); b.clock.begin(); whole = 0
        for d, i in turn:
            s = up(d); t0 = time.process_time(); move(b, s); dt = time.process_time() - t0; T[name][0].append(dt); whole += dt
        T[name][1].append(whole)
    if time.time() - t00 > 420: break
for name, (a, w) in T.items():
    for what, x in (('move', a), ('turn', w)): x.sort(); print(name, what, len(x), 'mean', round(sum(x) / len(x), 3), 'p50', round(x[len(x) // 2], 3), 'p99', round(x[len(x) * 99 // 100], 3), 'slowest', [round(v, 3) for v in x[-3:]])
