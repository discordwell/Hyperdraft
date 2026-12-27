import sys, json, subprocess, os
sys.path.insert(0, '~/wt/mend2-yugioh'); os.chdir('~/wt/mend2-yugioh')
# pos.py [since]: what stands at my side in words, my moves, and what has happened since that step
from src.table import telling
from src.server.routes.table import table_game
P = json.load(sys.stdin); g = table_game(P['game']); b = P['steps'][-1]['board'] if P['steps'] else None
since = int(sys.argv[1]) if len(sys.argv) > 1 else None
if since is not None:
    for s in P['steps']:
        if s['n'] <= since: continue
        print(f"#{s['n']} {s['by']} {s['kind']}: {s['label']}" + ''.join(f"\n      - {(x.get('by') or '')} {x.get('says') or x.get('words') or x['kind']}" for x in s['beats'] if x.get('says') or x.get('words')))
if b:
    print(g.tell(b) if type(g).tell else telling.position(b))
print('TURN', P['turn'], 'ASK', P['ask'], 'last', P['last'], 'undo', P['undo'], 'OVER', P['over'])
no = {}
for i, m in enumerate(P['moves']):
    if m['why_not']: no.setdefault(m['why_not'], []).append(m['label'])
    else: print(f"  {i}. {m['label']}  [{m['kind']}{' ?' if m['chance'] else ''}]" + (f" @{m['placement']}" if m['placement'] is not None else ''))
for k, v in no.items(): print('  no:', '; '.join(v)[:200], '--', k)
