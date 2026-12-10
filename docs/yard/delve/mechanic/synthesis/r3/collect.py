import json, math, os, sys, glob
S = sys.argv[1]; out = sys.argv[2]
BOSS = {'act1': 'fight_7', 'act2': 'fight_14', 'win': 'fight_20'}
def wil(k, n):
    z = 1.96; p = k / n; d = 1 + z*z/n; c = (p + z*z/(2*n))/d; h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d
    return [round(100*(c-h), 1), round(100*(c+h), 1)]
def load(name):
    rows = {}
    for line in open(f'{S}/runs/{name}.jsonl'):
        r = json.loads(line); cleared = set(); stalled = False
        for f in r['fights']:
            if f['works'] > 60: stalled = True; break
            if f['won']: cleared.add(f['c'])
        rows[r['seed']] = {k: v in cleared for k, v in BOSS.items()} | {'stall': stalled or r['result'] == 'stalled'}
    return rows
def mcnemar(b, c):
    n = b + c
    if n == 0: return 1.0
    k = min(b, c); p = sum(math.comb(n, i) for i in range(k+1)) / 2**n
    return round(min(1.0, 2*p), 4)
def arm(name, base=None, policy=None, pool=None):
    a = load(name); n = len(a); o = {'runs': n}
    if policy: o['policy'] = policy
    if pool: o['seeds'] = pool
    for k in BOSS:
        x = sum(v[k] for v in a.values()); o[k] = round(100*x/n, 1); o[k + '95'] = wil(x, n)
    o['stalled'] = sum(v['stall'] for v in a.values())
    if base:
        b = load(base); seeds = [s for s in a if s in b]
        g = sum(1 for s in seeds if a[s]['win'] and not b[s]['win']); l = sum(1 for s in seeds if not a[s]['win'] and b[s]['win'])
        o['against'] = base; o['winsGained'] = g; o['winsLost'] = l; o['p'] = mcnemar(g, l)
    return o
def meta(name):
    m = json.load(open(f'{S}/runs/{name}.meta.json')); p = m['policy']
    sets = {k.replace('tuning.mech.course.', ''): v for k, v in p['sets'].items()}
    return {'take': p['take'], 'sets': sets}, f"{m['seeds']['pool']} {m['seeds']['from']}..{m['seeds']['from'] + m['seeds']['runs'] - 1}"
res = {'about': "T3 round 3's measures on the real module, in a scratch copy of the lane's yard/ with probe.patch applied. The strong player is the balance read's (the engine's searching player at beam 60, ore priced 3 times, Drive Home forged first; drive.ts), Hard. standCap 0.5 is the player's mend (the read's finding 9), not a rule. driveCounts builtAll with drivePer 2 and lampFreeAll true is the rule decided.", 'runs': {}, 'firstMinute': {}, 'light': {}, 'actOne': {}}
groups = [
 ('dev', 'baseCap', ['base', 'edgesCap', 'r1-bare', 'r2-bare', 's-b2p1', 's-raisers2', 's-left2', 'b-lamp', 'b-fh', 'b-fw', 'b-fold', 'b-brace', 'b-foldbrace', 'b-swing', 'b-drive', 'r2l-bare', 't-b2p1', 't-left2']),
 ('dev', 'base', ['t-lamp-uncapped', 't-fold-uncapped', 't-rule-uncapped-nolamp', 't-rule-fold-uncapped']),
 ('dev', 'r1-bare', ['r1-mason', 'r1-cairn', 'r1-edge', 'r1-wide']),
 ('dev', 'r2l-bare', ['pk-fold', 'pk-brace', 'pk-foldbrace', 'pk-folddrive', 'pk-wallfold', 'pk-walls2', 'pk-temper', 'pk-prop', 'pk-fw', 'pk-fh3', 'pk-bare-uncapped']),
 ('confirm', 'all500-baseCap', ['all500-b-fold', 'all500-b-brace', 'all500-b-foldbrace', 'all500-pk-bare']),
 ('confirm', 'all500-pk-bare', ['all500-pk-fold', 'all500-pk-brace', 'all500-pk-foldbrace']),
 ('confirm', 'k0-baseCap', ['c-base', 'c-r1-bare', 'c-edges']),
]
def pm(name):
    src = name.replace('all500-', 'k0-')
    p, pool = meta(src)
    if name.startswith('all500-'): pool = 'confirm 0..499'
    return p, pool
for pool, base, arms in groups:
    if base not in res['runs']:
        p, s = pm(base); res['runs'][base] = arm(base, None, p, s)
    for a in arms:
        if not os.path.exists(f'{S}/runs/{a}.jsonl'): print('missing', a); continue
        p, s = pm(a); res['runs'][a + ('' if a not in res['runs'] else '@' + base)] = arm(a, base, p, s)
for f in sorted(glob.glob(f'{S}/fm/*.json')):
    n = os.path.basename(f)[:-5]
    if n not in ('h-asbuilt', 'asbuilt-reg', 'pk-hard', 'pk-reg', 'h-asbuilt-cap', 'asb-reg-cap', 'pk-hard-cap', 'pk-reg-cap', 'v-left', 'v-beside', 'v-b2p1', 'v-k1', 'v-k3', 'v-raisers2', 'v-edges'): continue
    d = json.load(open(f))
    res['firstMinute'][n] = {'difficulty': d['difficulty'], 'sets': {k.replace('tuning.mech.course.', ''): v for k, v in d['sets'].items()}, 'fights': d['fights'], 'turns': d['turns'], 'orderBeatsRandom': round(100*d['a'], 1), 'budgetTurn': round(100*d['b'], 1), 'freeBlocks': round(d['free'], 2), 'won': round(100*d['won'], 1), 'healthLost': round(d['hpLost'], 1), 'starterWon': round(100*d['starterWon'], 1), 'firstFightStarter': {'orderBeatsRandom': round(100*d['fight1Starter']['a'], 1), 'won': round(100*d['fight1Starter']['won'], 1), 'wonOnTurn1': d['fight1Starter']['turn1']}, 'torStarterWon': round(100*d['torStarterWon'], 1), 'byDeck': d['byDeck']}
for n in ('dead', 'asbuilt', 'lampfree'):
    d = json.load(open(f'{S}/light/{n}.json'))
    res['light'][{'dead': 'never-laid', 'asbuilt': 'as-built', 'lampfree': 'leaves-its-block'}[n]] = {pl: {k: {'fights': v['fights'], 'lightLaid': round(100*v['lightLaid'], 1), 'onTurn1': round(100*v['firstTurnLight'], 1), 'healthLost': round(v['hpLost'], 1), 'won': round(100*v['won'], 1)} for k, v in d[pl].items()} for pl in ('salt', 'hall')}
def act1(f):
    d = json.load(open(f)); runs = d['runs']; n = len(runs)
    c = {r['seed']: any(x['won'] and x['tier'] == 'boss' and x['act'] == 1 for x in r['fights']) for r in runs}
    return c
for who in ('n', 'e'):
    b = act1(f'{S}/pl/{who}-asbuilt.json')
    for n in ('asbuilt', 'r1', 'q1', 'r2', 'b2p1', 'left2'):
        a = act1(f'{S}/pl/{who}-{n}.json'); k = sum(a.values())
        res['actOne'][('newcomer' if who == 'n' else 'expert') + ':' + n] = {'runs': len(a), 'act1': round(100*k/len(a), 1), 'act195': wil(k, len(a)), 'gained': sum(1 for s in a if a[s] and not b[s]), 'lost': sum(1 for s in a if not a[s] and b[s])}
json.dump(res, open(out, 'w'), indent=1)
print(len(res['runs']), len(res['firstMinute']), len(res['actOne']))
