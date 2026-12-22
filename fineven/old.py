"""old.py OUT: the matches of the evening's trials (ev.py) as rows for fit.py"""
import json, sys, os, collections
sys.path.insert(0, os.path.expanduser('$LEAD/reports/even')); import finance as G
class Card: pass
FILES = dict(a1='', a2w='', a3='', c1='', f1='f1', f1b='f1', f2v='f2', f3='f3', g1='base2', r1='r1', r2='r2', r2b='r2b', r3a='r3', **{'be3-80000': 'be3', 'be5-80000': 'be5', 'v8-110000': 'v8', 'P1-100000': 'P1', 'P4-100000': 'P4', 'P5-100000': 'P5', 'P6-100000': 'P6', 'P7-100000': 'P7'})
NUM = {'f3': {"Monopoly's rent": 2}, 'r2b': {"Hyena's Health": 2}, 'P6': {"Grizzly's bite": 5}}
out = []; seen = set()
for file, patch in FILES.items():
    lists = {d: dict(x) for d, x in G.DECKS.items()}
    if patch: exec(open(f'/tmp/fineven/p/{patch}.py').read(), dict(F=type('F', (), dict(DECKS=lists)), C=type('C', (), dict(CARDS=collections.defaultdict(Card)))))
    delta = {d: {c: lists[d].get(c, 0) - G.DECKS[d].get(c, 0) for c in {**G.DECKS[d], **lists[d]} if lists[d].get(c, 0) != G.DECKS[d].get(c, 0)} for d in lists}
    assert all(sum(x.values()) == 0 for x in delta.values()); n = odd = 0
    for r in map(json.loads, open(f'/tmp/fineven/out/{file}.jsonl')):
        if 'err' in r or patch == 'r3' and 'Bear Raid' in (r['da'], r['db']): continue
        for i, d in enumerate((r['da'], r['db'])):
            over = [c for c, k in r['played'][i].items() if c not in lists[d]]; odd += bool(over)
        n += 1; key = (r['seed'], r['da'], r['db'], file); assert key not in seen, key; seen.add(key)
        out.append(dict(seed=r['seed'], a=r['da'], b=r['db'], first=r['first'], w=r['w'], level=r['A'], da=delta[r['da']], db=delta[r['db']], num=NUM.get(patch, {}), file=file))
    print(file, patch, n, 'odd', odd, {d: x for d, x in delta.items() if x})
open(sys.argv[1], 'w').write(''.join(json.dumps(r) + '\n' for r in out)); print(len(out))
