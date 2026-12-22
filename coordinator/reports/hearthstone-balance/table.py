"""table.py   the final table: each pairing only from matches with the decks as they are now"""
import json, glob, collections, math
S = {'Druid', 'Hunter', 'Paladin', 'Priest', 'Shaman', 'Warlock'}
def rows(pat): return [r for p in glob.glob(pat) for l in open(p) if l.startswith('RAW') for r in json.loads(l[4:])]
R = [r for r in rows('/tmp/hsb/M-0-*.txt') + rows('/tmp/hsb/M-2-*.txt')]
R += rows('/tmp/hsb/K-1-*.txt') + rows('/tmp/hsb/M-1-*.txt')
R += [r for r in rows('/tmp/hsb/Fi-*.txt') if {r[0], r[1]} <= S]
R += [r for r in rows('/tmp/hsb/L-0-*.txt') if 'Mage' in r[:2] and {r[0], r[1]} <= S | {'Mage'}]
W = collections.defaultdict(lambda: [0, 0])
for a, b, w, *_ in R:
    for i, (x, y) in enumerate(((a, b), (b, a))): W[x, y][1] += 1; W[x, y][0] += w == i
C = sorted({r[0] for r in R}); mean = {x: sum(W[x, y][0] / max(1, W[x, y][1]) for y in C if y != x) / max(1, sum(1 for y in C if y != x and W[x, y][1])) for x in C}
C.sort(key=lambda c: -mean[c]); print(len(R), 'matches; first wins', round(100 * sum(r[3] for r in R) / len(R)), '%; turns', round(sum(r[4] for r in R) / len(R), 1), '; fewest a pairing', min(W[x, y][1] for x in C for y in C if x != y))
print('          mean ' + ' '.join(c[:5].rjust(5) for c in C))
for x in C: print(f'{x:9} {100*mean[x]:4.0f}  ' + ' '.join('   . ' if x == y or not W[x, y][1] else f'{100*W[x,y][0]/W[x,y][1]:5.0f}' for y in C))
out = sorted(((W[x, y][0] / W[x, y][1], x, y, W[x, y][1]) for x in C for y in C if x != y and W[x, y][1]), reverse=True)
print('beyond 60:40:', ', '.join(f'{x}>{y} {100*p:.0f} of {n}' for p, x, y, n in out if p > .605))
print('surely beyond (one-sided 95%):', ', '.join(f'{x}>{y} {100*p:.0f}' for p, x, y, n in out if p - 1.65 * math.sqrt(p * (1 - p) / n) > .6))
for y in C: q = [100 * W[x, y][0] / W[x, y][1] for x in C if x != y and W[x, y][1]]; q and print('against', y, 'the others win', round(min(q)), 'to', round(max(q)))
