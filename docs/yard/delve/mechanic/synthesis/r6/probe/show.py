#!/usr/bin/env python3
"""show.py [PREFIX...]: one line an arm of out/arms.jsonl (the last row of each name)."""
import json, os, sys
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
seen = {}
for l in open(f'{S}/out/arms.jsonl'):
    d = json.loads(l); seen[d['name']] = d
for n, d in seen.items():
    if len(sys.argv) > 1 and not any(n.startswith(p) for p in sys.argv[1:]): continue
    b = d.get('boss1', {})
    print(f"{n:22s} n{d['n']:4d} win {d['win'][0]:5.1f} [{d['win'][1]:.0f},{d['win'][2]:.0f}] a1 {d['a1'][0]:5.1f} a2 {d['a2'][0]:5.1f} stall {d['stall']} boss1 {b.get('fight_7',[0])[0]:.0f}/{b.get('fight_14',[0])[0]:.0f}/{b.get('fight_20',[0])[0]:.0f} below {d.get('below')} st {d.get('st')} inWins {d['shareWins']}")
