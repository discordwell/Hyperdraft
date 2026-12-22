"""pool.py FILES...   the RAW lines of several runs of lab2.py pairs as one table"""
import sys, json, collections, math
R = [r for p in sys.argv[1:] for line in open(p) if line.startswith('RAW') for r in json.loads(line[4:])]
W = collections.defaultdict(lambda: [0, 0])
for a, b, w, *_ in R:
    for i, (x, y) in enumerate(((a, b), (b, a))):
        W[x, y][1] += 1; W[x, y][0] += w == i; W[x][1] += 1; W[x][0] += w == i
C = sorted({r[0] for r in R} | {r[1] for r in R}, key=lambda c: -W[c][0] / W[c][1])
n = min(W[c][1] for c in C); print(len(R), 'matches; first wins', round(100 * sum(r[3] for r in R) / len(R)), '%; turns', round(sum(r[4] for r in R) / len(R), 1), f'; a deck +-{98/math.sqrt(n):.0f}')
print('           all  ' + ' '.join(c[:5].rjust(5) for c in C))
for x in C: print(f'{x:9} {100*W[x][0]/W[x][1]:4.0f}  ' + ' '.join('   . ' if x == y or not W[x, y][1] else f'{100*W[x,y][0]/W[x,y][1]:5.0f}' for y in C))
print('worse than 60:40:', ', '.join(f'{x}>{y} {100*W[x,y][0]/W[x,y][1]:.0f} of {W[x,y][1]}' for x in C for y in C if x != y and W[x, y][1] and W[x, y][0] / W[x, y][1] > .6))
