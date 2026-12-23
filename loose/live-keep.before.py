"""open: a match of every game on the live site, some moves in it, what the page was told is noted. check: the same after a deploy."""
import json, sys, time, random, hashlib, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
B = 'https://hyperdraft.discordwell.com/api'; F = '/tmp/live_keep.json'
def ask(path, body=None):
    r = urllib.request.Request(B + path, None if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json', 'User-Agent': 'keep-check'})
    try:
        with urllib.request.urlopen(r, timeout=60) as a: return json.load(a)
    except urllib.error.HTTPError as e: return {'http': e.code, 'said': e.read()[:200].decode()}
def turn(i, last):
    for _ in range(12):
        p = ask(f'/table/{i}?since={last}&wait=15'); last = p.get("last", last)
        if p.get('over') or p.get('turn') == 'you' or 'http' in p: return p
    return p
def one(game):
    rng = random.Random(game); p = ask('/table', {'game': game, 'level': 'regular', 'seed': 77})
    if 'http' in p: return game, p
    i = p['id']; made = 0; slow = 0
    for _ in range(4):
        p = turn(i, p['last'])
        if p.get('over') or 'http' in p: break
        ms = [m for m in p['moves'] if not m.get('why_not')]
        if not ms: break
        q = ask(f'/table/{i}/move', {'move': rng.choice(ms)['id'], 'at': p['last']}); t = time.time()
        if 'http' in q: p = q; break
        made += not q.get('refused'); p = q; p = turn(i, p['last']); slow = max(slow, time.time() - t)
        if 'http' in p: break
    return game, {'id': i, 'made': made, 'slowest_s': round(slow, 1), **{k: p.get(k) for k in ('last', 'turn', 'over', 'http', 'said')}, 'moves': sorted(str(m['id']) for m in p.get('moves', []))}
def again(item):
    game, w = item
    if 'id' not in w: return game, 'was not opened'
    p = ask(f"/table/{w['id']}?since=-1")
    if 'http' in p: return game, p
    same = sorted(str(m['id']) for m in p['moves']) == w['moves']
    ms = [m for m in p['moves'] if not m.get('why_not')]; went = None
    if ms and p['turn'] == 'you' and not p['over']:
        q = ask(f"/table/{w['id']}/move", {'move': ms[0]['id'], 'at': p['last']}); went = q.get('last', -1) > p['last'] if 'http' not in q else q
    return game, {'last': (w['last'], p['last']), 'same moves': same, 'goes on': went, 'over': bool(p['over'])}
if sys.argv[1] == 'open':
    games = [g['id'] for g in ask('/table/games')['games']]
    with ThreadPoolExecutor(6) as ex: got = dict(ex.map(one, games))
    json.dump(got, open(F, 'w'))
    for g, w in got.items(): print(g, {k: v for k, v in w.items() if k != 'moves'}, len(w.get('moves', [])))
else:
    with ThreadPoolExecutor(6) as ex:
        for g, w in ex.map(again, json.load(open(F)).items()): print(g, w)
