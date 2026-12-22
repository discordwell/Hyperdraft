"""ptable.py FILE...   pairings, card use and first or second out of lab.py's kept matches"""
import sys, json, collections
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; W = collections.defaultdict(list); D = ['warrior', 'goat', 'monarch', 'burn', 'dragon']; C = collections.defaultdict(lambda: [0, 0, 0, 0.0, 0, 0]); F = collections.defaultdict(list)
for r in rows:
    a, b = r['decks']; x = .5 if r['won'] is None else float(r['won'] == 0)
    if a != b: W[a, b].append(x); W[b, a].append(1 - x); F[a, b].append(x)
    for s in (0, 1):
        for n, (h, u, t, k) in r['cards'][s].items():
            e = C[r['decks'][s], n]; e[0] += h; e[1] += u; e[2] += t; e[3] += h * (x if s == 0 else 1 - x); e[4] += k
print(len(rows), 'matches, turns %.1f, who begins wins %.0f%%, by: %s' % (sum(r['turns'] for r in rows) / len(rows), 100 * sum(x for v in F.values() for x in v) / sum(map(len, F.values())), dict(collections.Counter(r['how'] for r in rows))))
print(' ' * 9, *('%9s' % d for d in D), '     all')
for a in D:
    al = [x for b in D for x in W[a, b]]
    print('%9s' % a, *('%9s' % ('-' if not W[a, b] else '%.0f (%d)' % (100 * sum(W[a, b]) / len(W[a, b]), len(W[a, b]))) for b in D), '   %.0f%% of %d' % (100 * sum(al) / max(1, len(al)), len(al)))
print('row begins, its share:'); [print('%9s' % a, *('%9s' % ('-' if not F[a, b] else '%.0f (%d)' % (100 * sum(F[a, b]) / len(F[a, b]), len(F[a, b]))) for b in D)) for a in D]
for a in D:
    al = [x for b in D for x in W[a, b]]; m = sum(al) / max(1, len(al)); print(a, '(drawn, used %, turns waited, wins when drawn less the share, in hand at the end %)')
    print('  ' + ' | '.join('%s %d %.0f%% %.1f %+.0f %.0f%%' % (n, e[0], 100 * e[1] / e[0], e[2] / max(1, e[1]), 100 * (e[3] / e[0] - m), 100 * e[4] / e[0]) for (k, n), e in sorted(C.items(), key=lambda z: -z[1][3] / z[1][0]) if k == a))
