"""table2.py SPEC...   the whole table from several sets of runs. SPEC = PATTERN[:A,B,..[:mod+mod]]: the pairings of PATTERN's files that touch one of these
classes (all when left out; `=A,B` both within, `!A,B` none of them), only matches with exactly these changes in."""
import json, glob, collections, math, sys
W = collections.defaultdict(lambda: [0, 0]); N = F = 0
for spec in sys.argv[1:]:
    pat, cls, mods, *_ = spec.split(':') + ['', '']
    for p in glob.glob(pat):
        for l in open(p):
            if not l.startswith('RAW'): continue
            for r in json.loads(l[4:]):
                a, b, w = r[:3]; s = {a, b}
                if cls:
                    k = set(cls.lstrip('=!').split(','))
                    if cls[0] == '=' and not s <= k or cls[0] == '!' and s & k or cls[0] not in '=!' and not s & k: continue
                if mods and set(mods.split('+')) - {'-'} != set(r[5] if len(r) > 5 else []): continue
                N += 1; F += r[3]
                for i, (x, y) in enumerate(((a, b), (b, a))): W[x, y][1] += 1; W[x, y][0] += w == i
C = sorted({x for x, _ in W}); has = lambda x, y: W[x, y][1] > 0
mean = {x: sum(W[x, y][0] / W[x, y][1] for y in C if y != x and has(x, y)) / max(1, sum(1 for y in C if y != x and has(x, y))) for x in C}
C.sort(key=lambda c: -mean[c]); print(N, 'matches; first wins', round(100 * F / max(1, N)), '%; fewest a pairing', min(W[x, y][1] for x in C for y in C if x != y))
print('          mean ' + ' '.join(c[:5].rjust(8) for c in C))
for x in C: print(f'{x:9} {100*mean[x]:4.0f}  ' + ' '.join('      . ' if x == y or not has(x, y) else f'{100*W[x,y][0]/W[x,y][1]:4.0f}/{W[x,y][1]:<3}' for y in C))
out = sorted(((W[x, y][0] / W[x, y][1], x, y, W[x, y][1]) for x in C for y in C if x != y and has(x, y)), reverse=True)
print('beyond 60:40:', ', '.join(f'{x}>{y} {100*p:.0f} of {n}' for p, x, y, n in out if p > .605))
print('surely beyond (one-sided 95%):', ', '.join(f'{x}>{y} {100*p:.0f}' for p, x, y, n in out if p - 1.65 * math.sqrt(p * (1 - p) / n) > .6))
