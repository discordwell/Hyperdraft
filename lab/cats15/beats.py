"""beats.py <match id> [step]: what each beat of the match tells, for the person's seat: points of both houses as they stand after it"""
import json, sys
sys.path.insert(0, '~/wt/cats')
from src.table import store
from src.table.match import Match
d = json.load(open(f'~/lab/critic12/ids/{sys.argv[1]}.json')); only = int(sys.argv[2]) if len(sys.argv) > 2 else None
m = Match.replay('x' * 16, store._setup(d), d['log']); seat = f"p{d['setup']['you'] + 1}"
for s in m.seen[seat]:
    if only is not None and s.n != only: continue
    b = s.board; c = b['cards']
    print(s.n, 'round', b['turn'], s.by, s.label, '| you', b['you']['score'], 'foe', b['foe']['score'])
    nm = lambda i: c.get(i, {}).get('name', i) if i else None
    for t in s.beats:
        st = t['set']; print('    ', t['kind'], nm(t.get('cat')), t.get('side', ''), t.get('place', ''), '->', t.get('to_side', ''), t.get('to_place', ''), 'by', nm(t.get('sent_by')), '|', {k: v for k, v in st.items() if k.endswith('score') or '.points' in k or k.endswith('sick')}, 'gains', {w: [(nm(a), p) for a, p in g] for w, g in t['gains'].items()} if t.get('gains') else '')
