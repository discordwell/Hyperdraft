"""scale.py OUT SIZE FILES : how far to shake each weight: SIZE / the spread of its feature"""
import json, sys, numpy as np, collections
s = collections.Counter(); q = collections.Counter(); n = 0
for f in sys.argv[3:]:
    for i, l in enumerate(open(f)):
        if i > 6000: break
        _, row = json.loads(l); n += 1
        for k, x in row.items(): s[k] += x; q[k] += x * x
out = {}
for k in q:
    if k.startswith("Flagship") or k == "turn" or k.startswith("me."): continue
    sd = (q[k] / n - (s[k] / n) ** 2) ** .5
    out[k] = round(float(sys.argv[2]) / max(sd, .25), 3)
json.dump(out, open(sys.argv[1], "w"), indent=0); print(len(out), {k: v for k, v in list(out.items())[:60]})
