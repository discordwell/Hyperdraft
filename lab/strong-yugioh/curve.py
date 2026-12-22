"""The chance told at each decision of a match, and whether it was won.  curve.py RECORD..."""
import json, re, sys
tot = []
for f in sys.argv[1:]:
    out = []; won = None
    for raw in open(f):
        r = json.loads(raw); c = (r.get('message') or {}).get('content')
        if not isinstance(c, list): continue
        for b in c:
            if b.get('type') == 'tool_result':
                t = b.get('content'); t = t if isinstance(t, str) else ''.join(x.get('text', '') for x in t or [])
                m = re.search(r'^1\. (?:YOUR LINE )?WINS (\d+)%', t, re.M); u = re.search(r'(Your|Their) turn (\d+)', t)
                if m and u: out.append((u.group(1)[0] + u.group(2), int(m.group(1))))
                if 'You won' in t: won = 1
                elif 'You lost' in t: won = 0
    tot += [(p / 100, won) for _, p in out]
    print(f.split('/')[-1][13:16], won, ' '.join(f'{a}:{p}' for a, p in out))
import collections
if tot:
    print('told', sum(p for p, _ in tot) / len(tot), 'square', sum((p - w) ** 2 for p, w in tot if w is not None) / len(tot), 'won share', sum(w for _, w in tot if w is not None) / len(tot))
