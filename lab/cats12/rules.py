"""rules.py lead files...: for every lead that Hard made (and for its other three), what each rule would have promised, against what came."""
import json, sys, math
from collections import defaultdict
pos = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
MID = lambda v: sorted(v)[len(v) // 2]
def rank(rows, held, q, key):
    """the end that comes when they answer as well as they can with a hand of `held` drawn from these: the best of it at the q-quantile"""
    rows = sorted(rows, key=key); n = len(rows); k = min(held, n); none = 1.0  # chance that none of the first i is held
    for i, r in enumerate(rows):
        none *= max(0, (n - i - k)) / (n - i)
        if 1 - none >= q: return r
    return rows[-1]
swing = lambda r: r[3][0] - r[3][2]            # they want this small
swing_b = lambda r: r[3][0] - r[3][2] + 0.5 * (r[3][1] - r[3][3])
def promise(rule, rows, held):
    if rule == 'least': return min(e[0] for r in rows for e in r[4]), max(e[2] for r in rows for e in r[4])
    if rule == 'least-best': return min(r[3][0] for r in rows), max(r[3][2] for r in rows)
    if rule == 'worst': r = min(rows, key=swing); return r[3][0], r[3][2]
    if rule.startswith('best'): r = rank(rows, held, float(rule[4:]), swing); return r[3][0], r[3][2]
    if rule.startswith('bett'): r = rank(rows, held, float(rule[4:]), swing_b); return r[3][0], r[3][2]
    if rule == 'now':
        won = [r[3][0] for r in rows if r[2]] or [r[3][0] for r in rows]; lost = [r[3][2] for r in rows if not r[2]] or [r[3][2] for r in rows]; return MID(won), MID(lost)
    if rule == 'mid': return MID([r[3][0] for r in rows]), MID([r[3][2] for r in rows])
    if rule == 'mean': k = [r[3] for r in rows]; return round(sum(x[0] for x in k) / len(k)), round(sum(x[2] for x in k) / len(k))
    if rule.startswith('sep'):  # each number by itself: mine at the q-quantile from below of what comes when they answer best for them ... 
        q = float(rule[3:]); a = sorted(r[3][0] for r in rows); b = sorted((r[3][2] for r in rows), reverse=True); return a[int(q * (len(a) - 1))], b[int(q * (len(b) - 1))]
def corr(p):
    n = len(p); mx = sum(a for a, _ in p) / n; my = sum(b for _, b in p) / n; c = sum((a - mx) * (b - my) for a, b in p); return c / math.sqrt(sum((a - mx) ** 2 for a, _ in p) * sum((b - my) ** 2 for _, b in p) or 1)
print(len(pos), 'leads made,', sum(len(p['leads']) for p in pos), 'tried')
print(f"{'rule':11} {'me kept':>8} {'exact':>6} {'me>0':>6} {'foe kept':>8} {'exact':>6} {'foe>0':>6} {'both':>5} | {'apart':>6} {'best by it = hard':>18} {'corr came':>9}  mean promise me/foe, came me/foe")
for rule in ['least', 'least-best', 'worst', 'best0.2', 'best0.3', 'best0.4', 'bett0.3', 'best0.5', 'best0.6', 'best0.7', 'best0.8', 'best0.9', 'bett0.5', 'bett0.7', 'now', 'mid', 'mean', 'sep0.1', 'sep0.25']:
    d = defaultdict(int); C = []; A = [0, 0]; agree = 0; tot = 0; S = [0, 0, 0, 0]
    for p in pos:
        ps = [promise(rule, l['table'], p['held']) for l in p['leads']]
        for (m, f), l in zip(ps, p['leads']):
            me, _, foe, _ = l['came']; tot += 1; d['me'] += me >= m; d['mex'] += me == m; d['foe'] += foe <= f; d['foex'] += foe == f; d['both'] += me >= m and foe <= f; d['me0'] += m > 0; d['foe0'] += f > 0; C.append((m - f, me - foe)); S[0] += m; S[1] += f; S[2] += me; S[3] += foe
        for i in range(len(ps)):
            for j in range(i): A[1] += 1; A[0] += ps[i] != ps[j]
        if len(ps) > 1: agree += max(range(len(ps)), key=lambda i: ps[i][0] - ps[i][1]) == max(range(len(ps)), key=lambda i: p['leads'][i]['n'])
    pc = lambda k: f"{100 * d[k] / tot:.0f}%"
    print(f"{rule:11} {pc('me'):>8} {pc('mex'):>6} {pc('me0'):>6} {pc('foe'):>8} {pc('foex'):>6} {pc('foe0'):>6} {pc('both'):>5} | {100 * A[0] / max(1, A[1]):5.0f}% {100 * agree / len(pos):17.0f}% {corr(C):9.2f}  {S[0] / tot:.1f}/{S[1] / tot:.1f}  {S[2] / tot:.1f}/{S[3] / tot:.1f}")
