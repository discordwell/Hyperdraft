"""table.py FILE...   the pairing table out of duel_learn.py's matches"""
import sys, json, collections
W = collections.defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        a, b, w = json.loads(l)[:3]
        if a != b: x = .5 if w is None else float(w == 0); W[a, b].append(x); W[b, a].append(1 - x)
D = ['warrior', 'goat', 'monarch', 'burn', 'dragon']; print(' ' * 9, *('%9s' % d for d in D), '     all')
for a in D:
    al = [x for b in D for x in W[a, b]]
    print('%9s' % a, *('%9s' % ('-' if not W[a, b] else '%.0f (%d)' % (100 * sum(W[a, b]) / len(W[a, b]), len(W[a, b]))) for b in D), '   %.0f%% of %d' % (100 * sum(al) / max(1, len(al)), len(al)))
