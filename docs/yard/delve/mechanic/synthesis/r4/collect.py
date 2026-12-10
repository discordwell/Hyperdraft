"""collect.py OUT: round 4's results file from the scratch outputs: every arm ev.py wrote (out/ev.jsonl; out/fm/ for the
first minute, a file an arm: NAME, -reg for Regular, -cap for the mend added, -confirm for the confirm pool), the routes readings (out/<name>/routes.json judged as the tool printed them, and the partner
searches), the first fight's count, the light's rows, and Drive Home's share of damage."""
import json, os, sys, glob, collections, math
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = f'{S}/out'
res = {'about': "T3 round 4's measures on the built module, in a scratch copy of the gameplay lane's yard/ with synthesis/r4/probe.patch applied (round 3's switches and round 4's). Hard unless said. The strong player is the balance read's (drive.ts: the engine's searching player at beam 60, ore priced 3 times, Drive Home forged first) with the mended leaf (standCap 0.5). Round 4's rule: driveCounts builtAll, driveShape rising, driveEdge false, lampFreeAll true; the meadow's sizes in fell-r4; the leaf's term driveLeaf 0.25 with standCap 0.5 is the package 'p4'. Seeds: dev for the work, confirm 0..499 (whole runs) and 0..99 (the first minute) to confirm; no frozen seed.", 'fellR4': json.load(open(f'{O}/fell-r4.json')), 'package': open(f'{O}/package.txt').read().split(), 'arms': {}, 'actOne': {}, 'firstMinute': {}, 'routes': {}, 'count': {}, 'light': {}, 'damage': {}}
# Whole runs and the shipped players' Act 1, by arm and run tag (the last row of each); the first minute by its own file.
for l in open(f'{O}/ev.jsonl'):
    r = json.loads(l)
    if 'strong' in r:
        res['arms'][r['strong']['tag']] = {'sets': r['sets'], 'fell': r['fell'], **r['strong']}
    if 'newcomer' in r:
        res['actOne'][r['name']] = {'sets': r['sets'], 'fell': r['fell'], 'newcomer': r['newcomer'], 'expert': r['expert']}
for f in sorted(glob.glob(f'{O}/fm/*.json')):
    j = json.load(open(f))
    res['firstMinute'][os.path.basename(f)[:-5]] = {'sets': j['sets'], 'difficulty': j['difficulty'], 'fights': j['fights'], 'turns': j['turns'], 'orderBeatsRandom': round(100*j['a'], 1), 'budgetTurn': round(100*j['b'], 1), 'won': round(100*j['won'], 1), 'hpLost': round(j['hpLost'], 1), 'firstFightStarter': {'orderBeatsRandom': round(100*j['fight1Starter']['a'], 1), 'won': round(100*j['fight1Starter']['won']), 'wonOnTurn1': j['fight1Starter']['turn1']}, 'torStarterWon': round(100*j['torStarterWon']), 'byDeck': j['byDeck'], 'byFight': j.get('byFight')}
for f in sorted(glob.glob(f'{O}/*/routes.json')) + sorted(glob.glob(f'{O}/*/among-*.json')):
    d = json.load(open(f)); name = os.path.relpath(f, O)
    drive = next((x for x in d['reads'] if x['scaler']['id'] == 'delve_drive'), None)
    md = open(f.replace('.json', '.md')).read()
    routes = [l for l in md.splitlines() if l.startswith('| ') and ('arranged |' in l or 'self-starting |' in l) and l.count('|') == 5]
    sep = next((l for l in md.splitlines() if l.startswith('- Separate arranged routes')), '')
    res['routes'][name] = {'base': {'early': d['base']['early'], 'late': d['base']['late']}, 'drive': None if drive is None else {'reads': drive['scaler']['reads'], 'alone': [drive['alone']['growth'], drive['alone']['lo'], drive['alone']['hi']], 'copies': drive.get('copies'), 'filler': [drive['filler']['with']['growth'], drive['filler']['with']['lo'], drive['filler']['with']['hi']], 'partners': drive['partners']['cards'], 'withPartners': drive['partners']['with']['growth'], 'partnersWithout': drive['partners']['without']['growth']}, 'scalers': {x['scaler']['id']: [round(x['alone']['growth'], 2), round(x['filler']['with']['growth'], 2), round(x['partners']['with']['growth'], 2), x['partners']['cards']] for x in d['reads']}, 'routes': routes, 'separate': sep}
for f in glob.glob(f'{O}/count-*.json'): res['count'][os.path.basename(f)[6:-5]] = json.load(open(f))
for f in glob.glob(f'{O}/light/*.json'): res['light'][os.path.basename(f)[:-5]] = json.load(open(f))
D = f'{O}/runs'
for f in sorted(glob.glob(f'{D}/*.jsonl')):
    g = collections.Counter(); h = collections.Counter(); n = 0
    for l in open(f):
        r = json.loads(l)
        if 'dmg' not in r: continue
        n += 1
        for k, (a, b) in r['dmg'].items(): g[k] += a; h[k] += b
    if n: res['damage'][os.path.basename(f)[:-6]] = {'runs': n, 'driveHits': round(100*g['Drive Home']/sum(g.values()), 1), 'driveHealth': round(100*h['Drive Home']/sum(h.values()), 1)}
json.dump(res, open(sys.argv[1], 'w'), indent=1)
print('arms', len(res['arms']), 'first minute', len(res['firstMinute']), 'routes', len(res['routes']), 'damage', len(res['damage']))
