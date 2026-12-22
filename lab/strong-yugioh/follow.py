"""How a visitor used the lines: which one it took, and how much chance that gave away.  follow.py RECORD..."""
import json, re, sys, collections
took = collections.Counter(); lost = []; own = []
for f in sys.argv[1:]:
    lines = []; 
    for raw in open(f):
        r = json.loads(raw); c = (r.get('message') or {}).get('content')
        if not isinstance(c, list): continue
        for b in c:
            if b.get('type') == 'tool_result':
                t = b.get('content'); t = t if isinstance(t, str) else ''.join(x.get('text', '') for x in t or [])
                got = re.findall(r'^\d+\. (?:YOUR LINE )?(?:WINS (\d+)%|(WINS THIS TURN|SURE)[^\n]*)[^\n]*\n\s+as moves: ([^\n]*)', t, re.M)
                if 'YOUR MOVE' in t or got: lines = [(int(a or 100), m.split(', ') if ', ' in m else m.split()) for a, _, m in got]
            if b.get('type') == 'tool_use' and b['name'].endswith('play'):
                mv = b['input'].get('moves') or []
                if not lines or not mv: took['no lines'] += 1; continue
                hit = [i for i, (w, m) in enumerate(lines) if mv[:len(m)] == m or m[:len(mv)] == mv]
                if hit: took[f'line {hit[0]+1}'] += 1; lost.append(lines[0][0] - lines[hit[0]][0])
                else: took['its own'] += 1; own.append((f[-24:-6], mv, lines[0]))
                lines = []
print(dict(took), 'given away by taking a lower line: mean %.1f points' % (sum(lost) / max(1, len(lost))), 'more than 3:', sum(x > 3 for x in lost))
for o in own[:40]: print(*o)
