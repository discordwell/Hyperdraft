#!/usr/bin/env python3
"""pair.py A B: seeds B wins that A loses (gained) and the reverse (lost), by the arms' wonSeeds."""
import json, os, sys
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
seen = {}
for l in open(f'{S}/out/arms.jsonl'):
    d = json.loads(l); seen[d['name']] = d
a, b = seen[sys.argv[1]], seen[sys.argv[2]]
A, B = set(a['wonSeeds']), set(b['wonSeeds'])
print(f"{sys.argv[1]} {a['win'][0]} -> {sys.argv[2]} {b['win'][0]}: gained {len(B - A)}, lost {len(A - B)}")
