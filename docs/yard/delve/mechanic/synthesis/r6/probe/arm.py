#!/usr/bin/env python3
"""arm.py NAME 'COURSE-JSON' [--take LIST] [--start LIST] [--runs N] [--from K] [--seeds dev|confirm] [--forge LIST] [--fell JSON]
One arm of T3 r5 draft-1's whole-run measures: the strong player (drive.ts --beam 60 --ore-share 3, the mend in the
module) on Hard, under the rule T3R5_COURSE gives, in the patched scratch copy. Prints wins, acts cleared with 95%
Wilson intervals, and each route's share of the health taken off foes."""
import json, math, os, subprocess, sys, collections
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Y = f'{S}/copy/yard'
def wil(k, n):
    if n == 0: return (0, 0)
    z = 1.96; p = k / n; d = 1 + z*z/n; c = (p + z*z/(2*n))/d; h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d
    return 100*(c-h), 100*(c+h)
GROUP = {'Drive Home': 'drive', 'Raise the Fold': 'mason', 'Drystone Wall': 'mason', 'Topple': 'mason',
         'Pick': 'edges', 'Mattock': 'edges', 'Chisel': 'edges', 'Sledge': 'edges',
         'Light the Room': 'lamp', 'Dazzle': 'lamp', 'False Dawn': 'lamp', 'Struck Lode': 'lode', 'Burst the Vein': 'lode'}
def main():
    a = sys.argv[1:]
    name, rule = a[0], a[1]
    opt = {'take': 'none', 'start': '', 'runs': '100', 'from': '0', 'seeds': 'dev', 'forge': 'drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace', 'fell': '{}', 'place': '{}', 'workers': '2', 'set': '', 'worked': '', 'env': '', 'grant': ''}
    i = 2
    while i < len(a):
        if a[i].startswith('--') and a[i][2:] in opt: opt[a[i][2:]] = a[i+1]; i += 2
        else: i += 1
    env = dict(os.environ, T3R5_COURSE=rule, T3R5_FELL=opt['fell'], T3R5_PLACE=opt['place'])
    os.makedirs(f'{S}/out/runs', exist_ok=True)
    cmd = ['node', 'probe/locked.ts', opt['workers'], '--', 'node', 'notes/delve-balance/drive.ts', '--name', name, '--beam', '60', '--ore-share', '3',
           '--take', opt['take'], '--forge', opt['forge'], '--runs', opt['runs'], '--from', opt['from'], '--seeds', opt['seeds'], '--workers', opt['workers'], '--out', f'{S}/out/runs']
    if opt['start']: cmd += ['--start', opt['start']]
    if opt['worked']: cmd += ['--worked-cap', opt['worked']]
    if opt['grant']: cmd += ['--grant', opt['grant']]
    for kv in opt['env'].split():
        k, v = kv.split('=', 1); env[k] = v
    for x in opt['set'].split():
        cmd += ['--set', x]
    out_set = opt['set']
    r = subprocess.run(cmd, cwd=Y, env=env, capture_output=True, text=True)
    if r.returncode != 0: print(r.stdout[-1500:], r.stderr[-3000:], file=sys.stderr); raise SystemExit(1)
    rows = [json.loads(l) for l in open(f'{S}/out/runs/{name}.jsonl')]
    n = len(rows)
    def cl(r, c):
        return any(f['won'] and f['c'] == c and f['works'] <= 60 for f in r['fights'])
    out = {'name': name, 'grant': opt['grant'], 'worked': opt['worked'], 'env': opt['env'], 'forge': opt['forge'], 'rule': json.loads(rule), 'take': opt['take'], 'start': opt['start'], 'seeds': opt['seeds'], 'from': int(opt['from']), 'n': n, 'set': opt['set'], 'place': opt['place'], 'fell': opt['fell']}
    for k, c in (('a1', 'fight_7'), ('a2', 'fight_14'), ('win', 'fight_20')):
        kk = sum(cl(r, c) for r in rows); lo, hi = wil(kk, n)
        out[k] = [round(100*kk/n, 1), round(lo, 1), round(hi, 1)]
    out['stall'] = sum(1 for r in rows if r['result'] == 'stalled' or any(f['works'] > 60 for f in r['fights']))
    g = collections.Counter(); byc = collections.Counter(); won = collections.Counter(); wonc = collections.Counter()
    for r in rows:
        for k, (_, h) in r.get('dmg', {}).items():
            byc[k] += h; g[GROUP.get(k, 'other')] += h
            if cl(r, 'fight_20'): won[GROUP.get(k, 'other')] += h; wonc[k] += h
    tot = sum(g.values()) or 1; wt = sum(won.values()) or 1
    out['share'] = {k: round(100*v/tot, 1) for k, v in g.most_common()}
    out['shareWins'] = {k: round(100*v/wt, 1) for k, v in won.most_common()}
    out['cards'] = {k: round(100*v/tot, 1) for k, v in byc.most_common(8)}
    # per-run route shares among won runs: how many wins had drive > 50%
    dom = collections.Counter()
    for r in rows:
        if not cl(r, 'fight_20'): continue
        d = collections.Counter()
        for k, (_, h) in r.get('dmg', {}).items(): d[GROUP.get(k, 'other')] += h
        t = sum(d.values()) or 1
        top = d.most_common(1)[0]
        dom[f"{top[0]}{'>50' if top[1]/t > 0.5 else ''}"] += 1
    out['winsBy'] = dict(dom)
    def fw(c):
        fs = [f for r in rows for f in r['fights'] if f['c'] == c]
        return [round(100*sum(1 for f in fs if f['won'] and f['works'] == 1)/max(1, n), 1), len(fs)]
    out['boss1'] = {c: fw(c) for c in ('fight_7', 'fight_14', 'fight_20')}
    below = [f for r in rows for f in r['fights'] if int(f['c'].split('_')[1]) > 7 and f['won']]
    out['below'] = {'w1': round(100*sum(1 for f in below if f['works'] == 1)/max(1, len(below)), 1), 'works': round(sum(f['works'] for f in below)/max(1, len(below)), 2)}
    sts = [f['st'] for r in rows for f in r['fights'] if 'st' in f and int(f['c'].split('_')[1]) > 7]
    if sts:
        m = len(sts)
        out['st'] = {'cm': round(sum(x['cm'] for x in sts)/m, 2), 'cm3': round(100*sum(1 for x in sts if x['cm'] >= 3)/m, 1), 'wm': round(sum(x['wm'] for x in sts)/m, 2), 'wm3': round(100*sum(1 for x in sts if x['wm'] >= 3)/m, 1),
                     'fold': round(100*sum(1 for x in sts if x['fw'] > 0)/m, 1), 'fold1': round(100*sum(1 for x in sts if x['fw'] == 1)/m, 1), 'temper1': round(100*sum(1 for x in sts if x['tw'] == 1)/m, 1), 'em': round(sum(x['em'] for x in sts)/m, 2)}
    out['wonSeeds'] = [r['seed'] for r in rows if cl(r, 'fight_20')]
    hp = [sum(f['hp0'] - f['hp1'] for f in r['fights']) for r in rows]
    print(json.dumps(out))
    with open(f'{S}/out/arms.jsonl', 'a') as fh: fh.write(json.dumps(out) + '\n')
main()
