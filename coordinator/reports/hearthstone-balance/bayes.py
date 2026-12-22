"""bayes.py [now=mod,mod] [out=TABLE.json]   all Hard and S-level matches of my screens in one model: logit(A beats B) = pairing + changes of A - changes of B; a change
has an effect on its deck and a smaller one of its own in each pairing; Hard and the in-between player have their own pairings and share the changes (each with
a small difference of its own). Prints the table expected on Hard with `now` in, with its error."""
import sys, json, glob, collections, re, math, os, pickle, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); arg = dict(x.split('=', 1) for x in sys.argv[1:] if '=' in x)
OWN = {k: c for l in open(H + '/mods.py') for k, c in re.findall(r"'(\w+)'\]? ?[:=] \('(\w*)'", l)}
C = ['Warrior', 'Warlock', 'Paladin', 'Druid', 'Rogue', 'Hunter', 'Shaman', 'Mage', 'Priest']
OLD = '''. 55 58 44 68 58 50 72 44
45 . 49 63 47 31 62 41 71
42 51 . 46 49 37 63 44 67
56 37 54 . 46 60 61 53 36
32 53 51 54 . 57 37 49 67
42 69 63 40 43 . 40 45 44
50 38 37 39 63 60 . 39 62
28 59 56 47 51 55 61 . 27
56 29 33 64 33 56 38 73 .'''.split('\n')
SIX = {'Warlock', 'Paladin', 'Hunter', 'Shaman', 'Mage', 'Priest'}
rows = []  # level, a, b, mods, wins of a, n
for i, l in enumerate(OLD):
    for j, x in enumerate(l.split()):
        if i < j: n = 20 if 'Rogue' in (C[i], C[j]) else 145 if {C[i], C[j]} <= SIX else 80; rows.append(('H', C[i], C[j], (), n * float(x) / 100, n))
T = collections.defaultdict(lambda: [0, 0]); skip = {'flat', 'altar', 'heart', 'swing'}
FILES = [(p, 'S' if re.match(r'S\d|V', os.path.basename(p)) else 'H') for p in sorted(glob.glob('/tmp/hsb/[AFGSTUVWXYZ][0-9]*-w*.txt'))]
B3 = 'purge moon mercy6 g2 w4 pa1 h4 wl2 d2'.split(); LABS = {'F': B3, 'G': B3 + ['sh1', 'cf5', 'tk2']}  # what the labs b3 and b4 have in
for p, lv in FILES:
    for l in open(p):
        if l.startswith('RAW'):
            for r in json.loads(l[4:]):
                a, b, w, *_ = r; m = tuple(sorted(set(r[5]) if len(r) > 5 else ())); m = tuple(sorted({*m, *(x for x in LABS[os.path.basename(p)[0]] if OWN[x] in r[:2])})) if os.path.basename(p)[0] in LABS else m
                if skip & set(m) or w is None or lv == 'S' and 'Rogue' in (a, b): continue  # the in-between player cannot play the Rogue (20 of 100)
                if C.index(a) > C.index(b): a, b, w = b, a, 1 - w
                t = T[lv, a, b, m]; t[1] += 1; t[0] += w == 0
rows += [(lv, a, b, m, w, n) for (lv, a, b, m), (w, n) in T.items()]
idx, sd = {}, []
def col(k, s):
    if k not in idx: idx[k] = len(sd); sd.append(s)
    return idx[k]
def feats(lv, a, b, ms):
    f = {col(('pair', lv, a, b), .7): 1.0}
    for m in ms:
        c = OWN[m]; s = 1 if c == a else -1; o = b if c == a else a
        if c not in (a, b): continue
        for k, q in ((('all', m), .5), (('all', m, lv), .12), (('on', m, o), .35), (('on', m, o, lv), .12)): f[col(k, q)] = s
    return f
F = [feats(lv, a, b, m) for lv, a, b, m, w, n in rows]
X = np.zeros((len(rows), len(sd)))
for i, f in enumerate(F):
    for j, v in f.items(): X[i, j] = v
W = np.array([r[4] for r in rows], float); N = np.array([r[5] for r in rows], float); prec = 1 / np.array(sd) ** 2; b = np.zeros(len(sd))
for _ in range(30):
    p = 1 / (1 + np.exp(-X @ b)); g = X.T @ (W - N * p) - prec * b; HH = (X.T * (N * p * (1 - p))) @ X + np.diag(prec); d = np.linalg.solve(HH, g); b += d
    if abs(d).max() < 1e-6: break
cov = np.linalg.inv(HH); now = [m for m in arg.get('now', '').split(',') if m]; k0 = len(sd); out = {}; P = {}
for i, a in enumerate(C):
    for c in C[i + 1:]:
        v = np.zeros(k0); extra = 0
        for j, s in feats('H', a, c, now).items():
            if j < k0: v[j] = s
            else: extra += sd[j] ** 2
        x = v @ b; se = math.sqrt(v @ cov @ v + extra); q = 1 / (1 + math.exp(-x)); P[a, c] = q, 100 * se * q * (1 - q); P[c, a] = 1 - q, P[a, c][1]; out[f'{a}>{c}' if a < c else f'{c}>{a}'] = q if a < c else 1 - q
mean = {a: 100 * sum(P[a, c][0] for c in C if c != a) / 8 for a in C}; C.sort(key=lambda c: -mean[c])
print('with', ','.join(now), ':', int(sum(r[5] for r in rows)), 'matches\n               ' + ' '.join(c[:6].rjust(7) for c in C))
for a in C: print(f'{a:9}{mean[a]:4.0f}  ' + ' '.join('     . ' if a == c else f'{100*P[a,c][0]:4.0f}~{P[a,c][1]:<2.0f}' for c in C))
if 'out' in arg: json.dump(out, open(arg['out'], 'w'))
if 'mods' in sys.argv:
    for m in sorted({k[1] for k in idx if k[0] == 'all' and len(k) == 2 and idx[k] < k0}): print(f'{m:9}{OWN[m]:8} all {25*(b[idx["all",m]]+b[idx.get(("all",m,"H"),idx["all",m])]*(("all",m,"H") in idx)):+4.0f}   ' + ' '.join(f'{o[:5]} {25*(b[idx["all",m]]+b[idx["on",m,o]]+sum(b[idx[k]] for k in (("all",m,"H"),("on",m,o,"H")) if k in idx)):+.0f}' for o in C if idx.get(("on", m, o), k0) < k0))
