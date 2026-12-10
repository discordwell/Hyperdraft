"""pairs.py BASE ARM ...: the strong player's wins with a 95% Wilson interval, and for each arm the seeds it wins that
BASE loses and the reverse, with the two-sided exact sign test's p. A fight of more than 60 Works is a stall."""
import json, math, os, sys
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', 'runs')
def wil(k, n):
    z = 1.96; p = k / n; d = 1 + z*z/n; c = (p + z*z/(2*n))/d; h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d
    return 100*(c-h), 100*(c+h)
def load(name):
    out = {}
    for l in open(f'{D}/{name}.jsonl'):
        r = json.loads(l); won = set(); ok = True
        for f in r['fights']:
            if f['works'] > 60: ok = False; break
            if f['won']: won.add(f['c'])
        out[r['seed']] = {'a1': 'fight_7' in won, 'a2': 'fight_14' in won, 'win': 'fight_20' in won}
    return out
def sign(b, c):
    n = b + c
    if n == 0: return 1.0
    k = min(b, c); return min(1.0, 2 * sum(math.comb(n, i) for i in range(k + 1)) / 2 ** n)
base = load(sys.argv[1])
for name in sys.argv[1:]:
    a = load(name); n = len(a); k = sum(v['win'] for v in a.values()); lo, hi = wil(k, n)
    g = sum(1 for s in a if a[s]['win'] and s in base and not base[s]['win']); l = sum(1 for s in a if not a[s]['win'] and s in base and base[s]['win'])
    print(f"{name:26s} n {n}  Act 1 {100*sum(v['a1'] for v in a.values())/n:.1f}%  Act 2 {100*sum(v['a2'] for v in a.values())/n:.1f}%  wins {100*k/n:.1f}% [{lo:.1f}, {hi:.1f}]" + ('' if name == sys.argv[1] else f"  gained {g}, lost {l}, p {sign(g, l):.4f}"))
