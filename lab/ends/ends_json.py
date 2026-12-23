"""ends_json.py <port> <out> <game>... : the last three steps of a finished match of each game, as the page gets them"""
import json, subprocess, sys, urllib.request
port, out, games = sys.argv[1], sys.argv[2], sys.argv[3:]
for g in games:
    try:
        id = subprocess.run([sys.executable, '~/lab/ends/lay.py', g, 'won', port], capture_output=True, text=True, timeout=400); mid = id.stdout.strip()
        p = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/api/table/{mid}?since=-1'))
        k = [i for i, s in enumerate(p['steps']) if s['by'] and s['undoes'] is None][-1]
        p['steps'] = [{**s, 'n': i} for i, s in enumerate(p['steps'][k - 1:])]; p['last'] = len(p['steps']) - 1
        open(f'{out}/{g}.json', 'w').write(json.dumps(p, separators=(',', ':'), ensure_ascii=False)); print(g, p['game'], len(json.dumps(p)), [s['kind'] for s in p['steps']])
    except Exception as e: print(g, 'FAILED', repr(e)[:200], id.stderr[-300:])
