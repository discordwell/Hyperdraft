#!/usr/bin/env python3
"""The matte report's line for each key in a keys file: alpha, components, edge_px, the edge gate."""
import json, sys
r = json.load(open(sys.argv[1]))
for k in [l.strip() for l in open(sys.argv[2]) if l.strip()]:
    v = r.get(k)
    if v is None:
        print(f"{k}: not matted (no alpha)"); continue
    m = v["report"]
    print(f"{k}: alpha {m['alpha']}, components {m['components']}, edge_px {m['edge_px']}, edge gate {'pass' if v['gate_edge']['pass'] else 'FAIL ' + '; '.join(v['gate_edge']['why'])}")
