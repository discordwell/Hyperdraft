"""lay.py   three matches as guards with a monster laid in cell 2 this turn; prints their ids."""
import json, subprocess, urllib.request as u
base = 'http://127.0.0.1:8414/api/table/'
for _ in range(3):
    m = subprocess.run(["~/venv/bin/python", "~/lab/h-scp/new.py", "nightshift", "serpent", "regular", "11"], capture_output=True, text=True).stdout.strip()
    p = json.load(u.urlopen(base + m))
    step = p['steps'][-1]; b = step['board']
    a = next(x for x in p['moves'] if x['kind'] == 'lay' and x['placement'] == 'cell/2' and b['cards'][x['source']]['kind'] == 'monster' and not x['why_not'])
    r = u.Request(base + m + '/move', json.dumps({'move': a['id'], 'id': a['id'], 'at': step['n']}).encode(), {'Content-Type': 'application/json'})
    try: u.urlopen(r)
    except Exception as e: print(e, e.read()[:200])
    print(m)
