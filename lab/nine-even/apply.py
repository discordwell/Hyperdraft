"""apply.py PICK.json decks.py   writes a pick into LISTS, new cards behind the last"""
import json, re, sys, textwrap
p = json.load(open(sys.argv[1]))['decks']; f = sys.argv[2]; s = open(f).read(); ns = {}
i = s.index('LISTS: dict'); j = s.index('\n}\n', i); exec('from __future__ import annotations\n' + s[i:j + 3], ns); L = ns['LISTS']
for d, x in p.items():
    now = {c: L[d].get(c, 0) + x.get(c, 0) for c in {**L[d], **x}}; now = {c: n for c, n in now.items() if n}
    assert sum(now.values()) == 30 and max(now.values()) <= 2
    a = s.index(f'    "{d}": {{'); b = s.index('},\n', a) + 3; head = f'    "{d}": {{'
    body = textwrap.wrap(', '.join(f'"{c}":_{n}' for c, n in now.items()), 120 - len(head) - 1, break_long_words=False, break_on_hyphens=False)
    s = s[:a] + head + ('\n' + ' ' * len(head)).join(body).replace(':_', ': ') + '},\n' + s[b:]
open(f, 'w').write(s)
