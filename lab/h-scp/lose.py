"""lose.py   as guards, lays a monster in every cell it can and ends its turns, until the thieves have won; prints the match."""
import json, subprocess, sys, time, urllib.request as u
base = 'http://127.0.0.1:8414/api/table/'
for seed in range(1, 6):
    m = subprocess.run(["~/venv/bin/python", "~/lab/h-scp/new.py", "corridor", sys.argv[1], "hard", str(seed)], capture_output=True, text=True).stdout.strip()
    p = json.load(u.urlopen(base + m))
    for n in range(160):
        for _ in range(100):
            if p.get('over') or p['moves']: break
            time.sleep(.2); p = json.load(u.urlopen(base + m))
        step = p['steps'][-1]; b = step['board']; ms = [x for x in p['moves'] if not x['why_not']]
        if p.get('over') or not ms: break
        lay = [x for x in ms if x['kind'] == 'lay' and b['cards'].get(x['source'], {}).get('kind') == 'monster' and str(x['placement']).startswith('cell/')]
        end = [x for x in ms if x['kind'] in ('end', 'end_turn', 'pass')]
        a = (lay or end or ms)[0]
        p = json.load(u.urlopen(u.Request(base + m + '/move', json.dumps({'move': a['id'], 'id': a['id'], 'at': step['n']}).encode(), {'Content-Type': 'application/json'})))
        p = json.load(u.urlopen(base + m))
    b = p['steps'][-1]['board']
    print(m, 'over', p.get('over'), 'moves', n, b['you']['score'], b['foe']['score'], 'their hand', b['foe']['hand_size'], 'table', len(b['foe']['table']), flush=True)
    if p.get('over') and b['foe']['score'] >= 7: break
