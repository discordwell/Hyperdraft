import json, re, sys, collections
c = collections.Counter(); ex = []
for f in sys.argv[2:]:
    for raw in open(f):
        r = json.loads(raw); k = (r.get('message') or {}).get('content')
        if not isinstance(k, list): continue
        for b in k:
            if b.get('type') != 'tool_result': continue
            t = b.get('content'); t = t if isinstance(t, str) else ''.join(x.get('text', '') for x in t or [])
            m = re.search(r'^(play:\w+:)\s+Play ' + sys.argv[1] + r'(?: \(turns something up\))?$', t, re.M)
            if not m or 'Lines weighed' not in t: continue
            lines = re.findall(r'^(\d+)\. (?:YOUR LINE )?WINS (\d+)%[^\n]*\n\s+as moves: ([^\n]*)', t, re.M)
            if not lines: continue
            w = [(int(p), mv.split(', ')) for _, p, mv in lines]; has = [m.group(1) in mv for _, mv in w]
            kind = 'first' if has[0] and w[0][1][0] == m.group(1) else 'in line 1' if has[0] else 'only lower' if any(has) else 'in none'
            c[kind] += 1
            if not has[0]: ex.append((f[-24:-20], re.search(r'(Your|Their) turn \d+', t).group(0), w[0][0], max([p for (p, _), h in zip(w, has) if h], default=None), 'ends' if w[0][1][-1] == 'end::' else 'stops', len(w[0][1])))
print(sys.argv[1], dict(c)); print(*ex[:40], sep='\n')
