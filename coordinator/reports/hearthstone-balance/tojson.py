"""tojson.py OUT.json PRIOR.json|- FILES...   shares of a Hard table for opt.py; with a PRIOR table each pairing is drawn towards it as if that were 30 matches"""
import json, sys, collections, glob
pr = json.load(open(sys.argv[2])) if sys.argv[2] != '-' else {}
W = collections.defaultdict(lambda: [0, 0])
for p in sys.argv[3:]:
    for l in open(p):
        if l.startswith('RAW'):
            for a, b, w, *_ in json.loads(l[4:]):
                if a > b: a, b, w = b, a, None if w is None else 1 - w
                W[a, b][1] += 1; W[a, b][0] += w == 0
C = sorted({x for k in W for x in k})
json.dump({f'{a}>{b}': (W[a, b][0] + 30 * pr.get(f'{a}>{b}', .5)) / (W[a, b][1] + 30) if pr or 1 else 0 for a, b in W}, open(sys.argv[1], 'w'), indent=0)
