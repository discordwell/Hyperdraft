"""lengths.py A B FILES   A's share by length of the match (turns of either side)"""
import sys, json, collections
A, B = sys.argv[1:3]; T = collections.defaultdict(lambda: [0, 0])
for p in sys.argv[3:]:
    for l in open(p):
        if l.startswith('RAW'):
            for a, b, w, f, t, *_ in json.loads(l[4:]):
                if {a, b} == {A, B}: k = min(t // 4 * 4, 24); T[k][1] += 1; T[k][0] += (a, b)[w] == A if w is not None else 0
print(A, 'v', B, ' '.join(f'{k}-{k+3}: {100*w/n:.0f} ({n})' for k, (w, n) in sorted(T.items())))
