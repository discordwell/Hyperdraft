#!/usr/bin/env python3
"""rule.py BASE.json 'k=v k=v ...': a rule's JSON, the base's keys with the given ones laid over (values parsed as JSON)."""
import json, sys
r = json.load(open(sys.argv[1]))
for kv in (sys.argv[2].split() if len(sys.argv) > 2 else []):
    k, v = kv.split('=', 1)
    try: r[k] = json.loads(v)
    except Exception: r[k] = v
print(json.dumps(r))
