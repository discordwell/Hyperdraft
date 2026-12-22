import sys, json
from collections import defaultdict
A=[json.loads(l) for l in open(sys.argv[1])]; g=defaultdict(lambda: defaultdict(list))
for x in A: g[(tuple(x['id']),x['sure'])][x['spec']].append(int(x['won'] if x['sure'] else not x['dead']))
for k,v in sorted(g.items(), key=str):
    if any(0 in y for y in v.values()): print(k, dict(v))
