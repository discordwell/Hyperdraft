#!/usr/bin/env python3
"""grid.py TAG...: wins by arm for each tag, with first-Work boss kills and paired gained/lost against the arm before."""
import json, os, sys
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
seen = {}
for l in open(f'{S}/out/arms.jsonl'):
    d = json.loads(l); seen[d['name']] = d
for tag in sys.argv[1:]:
    for road in ('b', 'c', 'm', 's'):
        arms = [a for a in ('b', 'c0', 'c1', 'c2', 'c3', 'm0', 'm1', 'm2', 'm3', 's0', 's1', 's2', 's3', 's9') if a.startswith(road) and f'{tag}-{a}' in seen]
        if not arms: continue
        out = []; prev = None
        for a in arms:
            d = seen[f'{tag}-{a}']; w = set(d['wonSeeds'])
            pair = '' if prev is None else f" (+{len(w - prev)}/-{len(prev - w)})"
            b = d['boss1']
            out.append(f"{a} {d['win'][0]:.0f}{pair} a2:{d['a2'][0]:.0f} k1:{b['fight_7'][0]:.0f}/{b['fight_14'][0]:.0f}/{b['fight_20'][0]:.0f} st{d['stall']}")
            prev = w
        print(f"{tag} n{seen[f'{tag}-{arms[0]}']['n']}: " + ' | '.join(out))
