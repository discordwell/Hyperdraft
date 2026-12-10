#!/usr/bin/env python3
"""ev.py NAME "k=v ..." [--fell JSON] [--what fm,fmc,bare,a1] [--runs N] [--seeds dev|confirm] [--take LIST] [--regular]
One arm of T3 r4's measures on the scratch copy: the first minute (fork fell-turn's runner; fm unmended leaf, fmc
mended), the strong player's whole runs (bare, or --take), and the shipped newcomer's and expert's Act 1 (a1)."""
import json, math, os, subprocess, sys
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Y = f'{S}/copy/yard'
P = 'tuning.mech.course'
def wil(k, n):
    z = 1.96; p = k / n; d = 1 + z*z/n; c = (p + z*z/(2*n))/d; h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d
    return 100*(c-h), 100*(c+h)
def main():
    a = sys.argv[1:]
    name, sets = a[0], a[1].split()
    opt = {'fell': '{}', 'what': 'fm,fmc,bare,a1', 'runs': '200', 'seeds': 'dev', 'take': 'none', 'from': '0', 'fmseeds': '20', 'pool': 'dev'}
    regular = '--regular' in a
    i = 2
    while i < len(a):
        if a[i].startswith('--') and a[i][2:] in opt: opt[a[i][2:]] = a[i+1]; i += 2
        else: i += 1
    env = dict(os.environ, T3R4_FELL=opt['fell'], POOL=opt['pool'])
    what = opt['what'].split(',')
    out = {'name': name, 'sets': sets, 'fell': json.loads(opt['fell'])}
    def run(cmd):
        r = subprocess.run(cmd, cwd=Y, env=env, capture_output=True, text=True)
        if r.returncode != 0: print(r.stderr[-2000:], file=sys.stderr); raise SystemExit(1)
        return r.stdout
    setf = [x for s in sets for x in ('--set', f'{P}.{s}')]
    capped = any(x.startswith('standCap=') for x in sets)
    for w, cap in (('fm', []), ('fmc', ['--set', f'{P}.standCap=0.5'])):
        if w not in what or (w == 'fmc' and capped): continue
        o = run(['node', 'probe/locked.ts', '1', '--', 'node', 'probe/fm.ts', '--difficulty', 'regular' if regular else 'hard', '--seeds', opt['fmseeds'], '--name', name] + setf + cap)
        j = json.loads(o.strip().splitlines()[-1]); os.makedirs(f'{S}/out/fm', exist_ok=True)
        tag = f"{name}{'-reg' if regular else ''}{'-cap' if cap else ''}{'' if opt['pool']=='dev' else '-'+opt['pool']}"
        json.dump(j, open(f'{S}/out/fm/{tag}.json', 'w'))
        out[w] = {'order': round(100*j['a'], 1), 'budget': round(100*j['b'], 1), 'won': round(100*j['won'], 1), 'hp': round(j['hpLost'], 1), 'f1order': round(100*j['fight1Starter']['a'], 1), 'f1won': round(100*j['fight1Starter']['won']), 'f1turn1': j['fight1Starter']['turn1'], 'tor': round(100*j['torStarterWon']), 'byDeck': {k: v[1] for k, v in j['byDeck'].items()}, 'turns': j['turns']}
    if 'bare' in what:
        tag = name if opt['take'] == 'none' else f"{name}+{opt['take'].replace(':','').replace(',','+')}"
        if opt['seeds'] != 'dev': tag = f"{opt['seeds'][0]}{opt['runs']}-{tag}"
        run(['node', 'probe/locked.ts', '2', '--', 'node', 'notes/delve-balance/drive.ts', '--name', tag, '--beam', '60', '--ore-share', '3', '--take', opt['take'], '--forge', os.environ.get('FORGE', 'drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace'), '--runs', opt['runs'], '--from', opt['from'], '--seeds', opt['seeds'], '--workers', '2', '--out', f'{S}/out/runs'] + setf + ([] if capped else ['--set', f'{P}.standCap=0.5']))
        rows = [json.loads(l) for l in open(f'{S}/out/runs/{tag}.jsonl')]
        def cl(r, c):
            for f in r['fights']:
                if f['works'] > 60: return False
                if f['won'] and f['c'] == c: return True
            return False
        n = len(rows); o = {'tag': tag, 'n': n}
        for k, c in (('a1', 'fight_7'), ('a2', 'fight_14'), ('win', 'fight_20')):
            o[k] = round(100*sum(cl(r, c) for r in rows)/n, 1)
        o['stall'] = sum(1 for r in rows if r['result'] == 'stalled' or any(f['works'] > 60 for f in r['fights']))
        out['strong'] = o
    if 'a1' in what:
        os.makedirs(f'{S}/out/a1', exist_ok=True)
        tun = [x for s in sets for x in ('--tuning', f'mech.course.{s}')]
        for skill in ('newcomer', 'expert'):
            f = f'{S}/out/a1/{name}-{skill}.json'
            run(['node', 'notes/delve-balance/players-run.ts', '--label', name, '--out', f, '--workers', '2', '--skill', skill, '--runs', '500', '--hard'] + tun)
            d = json.load(open(f)); runs = d['runs']
            k = sum(any(x['won'] and x['tier'] == 'boss' and x['act'] == 1 for x in r['fights']) for r in runs)
            out[skill] = round(100*k/len(runs), 1)
    print(json.dumps(out))
    with open(f'{S}/out/ev.jsonl', 'a') as fh: fh.write(json.dumps(out) + '\n')
main()
